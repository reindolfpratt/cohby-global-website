import { track } from "@/lib/analytics";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  Globe2,
  Phone,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  PASSPORT_OPTIONS,
  PATHWAY_CHECKERS,
  PATHWAY_ORDER,
  RESIDENCE_OPTIONS,
  alternativesFor,
  buildCustomerChecklist,
  evaluateAnswers,
  isUkCitizen,
  visiblePathways,
  visibleQuestions,
  type ApplicantProfile,
  type PassportCitizenship,
  type PathwayCheckerConfig,
  type PathwayId,
} from "@/data/canadaEligibility";
import {
  buildAdvisorCaseBriefHtml,
  buildCommentsSummaryHtml,
  buildLeadFields,
  buildUnfinishedCheckHtml,
} from "@/data/canadaCaseBrief";
import { consultationLink } from "@/data/booking";

export type { PathwayId } from "@/data/canadaEligibility";

/** Salesforce Lead Rich Text Area field "Advisor Case Brief (Internal)". */
const SF_ADVISOR_BRIEF_FIELD = "00NSj0000052f5p";

/** Salesforce Lead picklist "Passport / Citizenship" (Passport_Citizenship__c). */
const SF_PASSPORT_FIELD = "00NSj0000054eYf";

/** Salesforce Lead picklists "Level of Education" and "Do You Have Valid English Language Test". */
const SF_EDUCATION_FIELD = "00NSj000002uvYj";
const SF_ENGLISH_TEST_FIELD = "00NSj000002uvgn";

const SF_ORG_ID = "00DgD000000GzkH";
const SF_WEB_TO_LEAD_URL =
  "https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8";

/**
 * Lead source for people who leave before the result. It must stay different
 * from "Canada 2027 Eligibility Checker": that one makes Salesforce email the
 * person a result, and these people do not have one.
 */
const UNFINISHED_LEAD_SOURCE = "Canada Checker - Did Not Finish";

/** How long someone can step away before we save them as unfinished. */
const STEP_AWAY_MS = 20_000;

/** iPhones freeze background pages at once, so a timer would never run there. */
const freezesInBackground = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

interface CapturedContact {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  citizenship: PassportCitizenship;
  residence: string;
}

/** Route offered instead when a non-British passport holder opens the UK Working Holiday check. */
const NON_UK_FALLBACK_PATHWAY: PathwayId = "skilled-ee";


interface CanadaEligibilityCheckerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPathwayId: PathwayId;
}

const CanadaEligibilityChecker = ({
  open,
  onOpenChange,
  initialPathwayId,
}: CanadaEligibilityCheckerProps) => {
  const [pathwayId, setPathwayId] = useState<PathwayId>(initialPathwayId);
  const [phase, setPhase] = useState<"contact" | "questions" | "result">("contact");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [citizenship, setCitizenship] = useState<PassportCitizenship | "">("");
  const [residenceChoice, setResidenceChoice] = useState<string>("");
  const [residenceOther, setResidenceOther] = useState("");
  const [routeNotice, setRouteNotice] = useState("");
  const [contactError, setContactError] = useState("");
  const [contactCaptured, setContactCaptured] = useState(false);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [textDraft, setTextDraft] = useState("");
  const [leadSent, setLeadSent] = useState(false);

  const sfFormRef = useRef<HTMLFormElement>(null);

  const residence =
    residenceChoice === "Other" ? residenceOther.trim() : residenceChoice;
  const profile: ApplicantProfile = { citizenship, residence };

  // Before the passport is chosen every route is shown; afterwards the UK
  // Working Holiday is only offered to British citizens.
  const tabPathways = citizenship ? visiblePathways(profile) : PATHWAY_ORDER;

  const config = PATHWAY_CHECKERS[pathwayId];
  const questions = visibleQuestions(config, answers);
  const currentQuestion = questions[questionIndex];

  // Read contact status without re-running the reset below when it changes,
  // otherwise submitting contact details would undo a pathway tab switch.
  const contactCapturedRef = useRef(contactCaptured);
  contactCapturedRef.current = contactCaptured;

  // Sync pathway when dialog opens for a specific row
  useEffect(() => {
    if (open) {
      setPathwayId(initialPathwayId);
      setQuestionIndex(0);
      setAnswers({});
      setLeadSent(false);
      setContactError("");
      setRouteNotice("");
      setPhase(contactCapturedRef.current ? "questions" : "contact");
      track({ name: "checker_open", route: PATHWAY_CHECKERS[initialPathwayId].shortTitle });
    }
  }, [open, initialPathwayId]);

  /* ---- Save people who leave their details but do not finish ---- */

  // Set when the contact step is accepted, cleared once the person is saved.
  const unfinishedRef = useRef<CapturedContact | null>(null);
  const savedEmailsRef = useRef(new Set<string>());
  const openRef = useRef(open);
  openRef.current = open;
  // Reopening or switching route clears the answers, so keep the fullest set.
  const furthestRef = useRef({ pathwayId, answers });
  if (Object.keys(answers).length >= Object.keys(furthestRef.current.answers).length) {
    furthestRef.current = { pathwayId, answers };
  }

  const saveUnfinishedRef = useRef(() => {});
  saveUnfinishedRef.current = () => {
    const person = unfinishedRef.current;
    if (!person) return;
    const { pathwayId: route, answers: given } = furthestRef.current;
    const routeConfig = PATHWAY_CHECKERS[route];
    const note = buildUnfinishedCheckHtml(
      routeConfig,
      evaluateAnswers(routeConfig, given, person),
      person
    );
    // A beacon still gets through while the page is closing. A form would not.
    const queued = navigator.sendBeacon(
      SF_WEB_TO_LEAD_URL,
      new URLSearchParams({
        oid: SF_ORG_ID,
        retURL: "https://www.cohbyglobal.com/",
        first_name: person.firstName,
        last_name: person.lastName,
        email: person.email,
        mobile: person.phone,
        phone: person.phone,
        country: person.residence,
        [SF_PASSPORT_FIELD]: person.citizenship,
        company: "Canada 2027 Eligibility Check (did not finish)",
        lead_source: UNFINISHED_LEAD_SOURCE,
        "00NSj000002uvld": "Canada",
        "00NSj000002uvor": routeConfig.internalTitle,
        "00NSj000002uvyXMAQ": note,
        [SF_ADVISOR_BRIEF_FIELD]: note,
        recordType: "012Sj000002A1o6",
        RecordTypeId: "012Sj000002A1o6",
      })
    );
    if (!queued) return;
    unfinishedRef.current = null;
    savedEmailsRef.current.add(person.email.toLowerCase());
  };

  const stepAwayTimerRef = useRef<number>();
  const cancelStepAway = () => window.clearTimeout(stepAwayTimerRef.current);
  const startStepAway = useCallback(() => {
    window.clearTimeout(stepAwayTimerRef.current);
    stepAwayTimerRef.current = window.setTimeout(
      () => saveUnfinishedRef.current(),
      STEP_AWAY_MS
    );
  }, []);

  // Closing the checker counts as stepping away, reopening it does not.
  useEffect(() => {
    if (open) cancelStepAway();
    else if (unfinishedRef.current) startStepAway();
  }, [open, startStepAway]);

  useEffect(() => {
    const saveNow = () => saveUnfinishedRef.current();
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        if (openRef.current) cancelStepAway();
      } else if (freezesInBackground()) {
        saveNow();
      } else if (unfinishedRef.current) {
        startStepAway();
      }
    };
    window.addEventListener("pagehide", saveNow);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", saveNow);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelStepAway();
      saveNow();
    };
  }, [startStepAway]);

  const submitToSalesforce = (
    targetConfig: PathwayCheckerConfig,
    finalAnswers: Record<string, string>
  ) => {
    const form = sfFormRef.current;
    if (!form) return;

    form
      .querySelectorAll(
        'input:not([name="oid"]):not([name="retURL"]), textarea'
      )
      .forEach((el) => el.remove());

    const appendField = (name: string, value: string) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    };

    // Textarea preserves full Rich-Text HTML payload cleanly
    const appendMultiline = (name: string, value: string) => {
      const textarea = document.createElement("textarea");
      textarea.name = name;
      textarea.value = value;
      textarea.hidden = true;
      form.appendChild(textarea);
    };

    const rows = evaluateAnswers(targetConfig, finalAnswers, profile);
    const contact = { email: email.trim(), phone: phone.trim(), citizenship, residence };
    const leadFields = buildLeadFields(rows);
    appendField("first_name", firstName.trim());
    appendField("last_name", lastName.trim());
    appendField("email", email.trim());
    appendField("mobile", phone.trim());
    appendField("phone", phone.trim());
    appendField("country", residence);
    appendField(SF_PASSPORT_FIELD, citizenship);
    appendField("company", "Canada 2027 Eligibility Check");
    appendField("lead_source", "Canada 2027 Eligibility Checker");
    appendField("00NSj000002uvld", "Canada");
    appendField("00NSj000002uvor", targetConfig.internalTitle);
    appendMultiline(
      "00NSj000002uvyXMAQ",
      buildCommentsSummaryHtml(targetConfig, rows, contact)
    );
    appendMultiline(
      SF_ADVISOR_BRIEF_FIELD,
      buildAdvisorCaseBriefHtml(targetConfig, rows, contact)
    );
    if (leadFields.education) appendField(SF_EDUCATION_FIELD, leadFields.education);
    if (leadFields.englishTest) appendField(SF_ENGLISH_TEST_FIELD, leadFields.englishTest);
    appendField("recordType", "012Sj000002A1o6");
    appendField("RecordTypeId", "012Sj000002A1o6");

    form.target = "sf_eligibility_frame";
    form.submit();
    setLeadSent(true);
    unfinishedRef.current = null;
    savedEmailsRef.current.add(email.trim().toLowerCase());
    track({ name: "checker_complete", route: targetConfig.shortTitle });
  };

  const handleStartCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, "");

    if (!firstName.trim() || !lastName.trim()) {
      setContactError("Please enter your first and last name.");
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setContactError("Please enter a valid email address.");
      return;
    }
    if (digitsOnly.length < 7) {
      setContactError("Please enter a valid phone or WhatsApp number (include country code).");
      return;
    }
    if (!citizenship) {
      setContactError("Please choose your passport / citizenship.");
      return;
    }
    if (!residence) {
      setContactError("Please tell us which country you live in.");
      return;
    }

    if (pathwayId === "uk-iec" && !isUkCitizen(profile)) {
      setPathwayId(NON_UK_FALLBACK_PATHWAY);
      setRouteNotice(
        "The UK Working Holiday is only for British citizens, so we have opened the skilled worker check for you instead."
      );
    } else {
      setRouteNotice("");
    }

    setContactError("");
    setContactCaptured(true);
    if (!savedEmailsRef.current.has(cleanEmail.toLowerCase())) {
      furthestRef.current = { pathwayId, answers: {} };
      unfinishedRef.current = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        citizenship,
        residence,
      };
    }
    track({ name: "checker_start", route: pathwayId === "uk-iec" && !isUkCitizen(profile) ? PATHWAY_CHECKERS[NON_UK_FALLBACK_PATHWAY].shortTitle : config.shortTitle });
    setQuestionIndex(0);
    setAnswers({});
    setPhase("questions");
  };

  const editContact = () => {
    setContactCaptured(false);
    setPhase("contact");
  };

  const handleSelectOption = (questionId: string, optionValue: string) => {
    const updatedAnswers = { ...answers, [questionId]: optionValue };
    setAnswers(updatedAnswers);

    // Follow-up questions appear after the answer that triggers them, so the
    // list is worked out again from the updated answers.
    const nextQuestions = visibleQuestions(config, updatedAnswers);
    if (questionIndex < nextQuestions.length - 1) {
      setTextDraft(updatedAnswers[nextQuestions[questionIndex + 1].id] ?? "");
      setQuestionIndex((prev) => prev + 1);
    } else {
      setPhase("result");
      submitToSalesforce(config, updatedAnswers);
    }
  };

  const switchPathway = (nextId: PathwayId) => {
    setPathwayId(nextId);
    setRouteNotice("");
    setQuestionIndex(0);
    setAnswers({});
    setLeadSent(false);
    setPhase(contactCaptured ? "questions" : "contact");
  };

  const evaluationRows = evaluateAnswers(config, answers, profile);
  const resultAlternatives = alternativesFor(config, profile);
  const gapRows = evaluationRows.filter((r) => !r.passes);
  const totalCount = questions.length;
  const isEligible = gapRows.length === 0;
  const requirements = buildCustomerChecklist(evaluationRows);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto p-0 border border-border bg-background">
        {/* Hidden Salesforce Web-to-Lead form */}
        <iframe
          name="sf_eligibility_frame"
          title="Eligibility submission frame"
          style={{ position: "absolute", left: "-9999px", width: 0, height: 0, border: 0 }}
        />
        <form
          ref={sfFormRef}
          action={SF_WEB_TO_LEAD_URL}
          method="POST"
          style={{ position: "absolute", left: "-9999px" }}
        >
          <input type="hidden" name="oid" value={SF_ORG_ID} />
          <input type="hidden" name="retURL" value="https://www.cohbyglobal.com/" />
        </form>

        {/* Dark Navy Brand Header matching Hero */}
        <DialogHeader className="px-6 pt-6 pb-5 bg-[#0B1E36] text-white border-b border-white/10 sticky top-0 z-20 text-left">
          <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.18em] text-[#EA7C01] mb-1">
            Canada 2027 Eligibility Checker
          </p>
          <DialogTitle className="text-xl sm:text-2xl font-heading font-bold text-white leading-snug pr-6">
            {config.title}
          </DialogTitle>
          <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
            {config.subtitle}
          </p>

          {/* Pathway Quick-Switcher Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-3">
            {tabPathways.map((id) => {
              const active = id === pathwayId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchPathway(id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-heading font-semibold transition-colors ${
                    active
                      ? "bg-[#EA7C01] text-white"
                      : "bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
                  }`}
                >
                  {PATHWAY_CHECKERS[id].shortTitle}
                </button>
              );
            })}
          </div>
        </DialogHeader>

        <div className="px-6 py-6">
          {phase === "contact" && (
            <form
              onSubmit={handleStartCheck}
              onChange={() => { if (contactError) setContactError(""); }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-heading font-bold text-lg text-foreground">
                  Step 1: Enter your contact details to begin
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  We’ll use these details to follow up about your{" "}
                  <strong className="text-foreground">{config.shortTitle}</strong> assessment.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="eligibility-first-name" className="block text-sm font-semibold text-foreground">
                      First Name <span className="text-[#EA7C01]">*</span>
                    </label>
                    <input
                      id="eligibility-first-name"
                      type="text"
                      autoComplete="given-name"
                      maxLength={40}
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="eligibility-last-name" className="block text-sm font-semibold text-foreground">
                      Last Name <span className="text-[#EA7C01]">*</span>
                    </label>
                    <input
                      id="eligibility-last-name"
                      type="text"
                      autoComplete="family-name"
                      maxLength={80}
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="eligibility-email"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Email Address <span className="text-[#EA7C01]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="eligibility-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="eligibility-phone"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Phone / WhatsApp Number <span className="text-[#EA7C01]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="eligibility-phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 7700 900000"
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="eligibility-citizenship" className="block text-sm font-semibold text-foreground">
                      Passport / Citizenship <span className="text-[#EA7C01]">*</span>
                    </label>
                    <select
                      id="eligibility-citizenship"
                      required
                      value={citizenship}
                      onChange={(e) => setCitizenship(e.target.value as PassportCitizenship | "")}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    >
                      <option value="" disabled>
                        Select your passport
                      </option>
                      {PASSPORT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt === "Other" ? "Other country" : opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="eligibility-residence" className="block text-sm font-semibold text-foreground">
                      Country you live in <span className="text-[#EA7C01]">*</span>
                    </label>
                    <div className="relative">
                      <Globe2 className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        id="eligibility-residence"
                        required
                        value={residenceChoice}
                        onChange={(e) => setResidenceChoice(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                      >
                        <option value="" disabled>
                          Select your country
                        </option>
                        {RESIDENCE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt === "Other" ? "Other country" : opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {residenceChoice === "Other" && (
                  <div className="space-y-1.5">
                    <label htmlFor="eligibility-residence-other" className="block text-sm font-semibold text-foreground">
                      Which country do you live in? <span className="text-[#EA7C01]">*</span>
                    </label>
                    <input
                      id="eligibility-residence-other"
                      type="text"
                      autoComplete="country-name"
                      maxLength={80}
                      required
                      value={residenceOther}
                      onChange={(e) => setResidenceOther(e.target.value)}
                      placeholder="For example: Nigeria"
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                )}

                {citizenship === "United Kingdom" && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    British citizens aged 18 to 35 can also check the{" "}
                    <strong className="text-foreground">UK Working Holiday</strong> route: up to 2 years in
                    Canada with no job offer needed.
                  </p>
                )}
              </div>

              {contactError && (
                <p role="alert" className="text-sm font-medium text-destructive">{contactError}</p>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <ShieldCheck className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                <span>
                  About 3 minutes, no documents needed. We save your details when
                  you continue and may contact you to help, even if you do not
                  finish.
                </span>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full sm:w-auto bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-7"
                >
                  Continue to Eligibility Check
                </Button>
              </div>
            </form>
          )}

          {/* PHASE 2: PATHWAY-SPECIFIC QUESTIONS */}
          {phase === "questions" && currentQuestion && (
            <div className="space-y-6">
              {routeNotice && (
                <p role="status" className="text-sm rounded-lg border border-[#EA7C01]/40 bg-[#EA7C01]/5 px-4 py-3 text-foreground">
                  {routeNotice}
                </p>
              )}
              {/* Top status & progress bar */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold uppercase tracking-wider text-primary">
                    Question {questionIndex + 1} of {totalCount} |{" "}
                    {currentQuestion.criterion}
                  </span>
                  <button
                    type="button"
                    onClick={editContact}
                    className="text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
                  >
                    {email}
                  </button>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#EA7C01] transition-all duration-300"
                    style={{
                      width: `${((questionIndex + 1) / totalCount) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Question text */}
              <div>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-foreground leading-snug">
                  {currentQuestion.prompt}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {currentQuestion.hint}
                </p>
              </div>

              {/* Short typed answer */}
              {currentQuestion.text && (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSelectOption(currentQuestion.id, textDraft.trim());
                  }}
                >
                  <input
                    key={currentQuestion.id}
                    type="text"
                    autoFocus
                    aria-label={currentQuestion.prompt}
                    maxLength={currentQuestion.text.maxLength}
                    placeholder={currentQuestion.text.placeholder}
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    className="w-full px-4 py-3.5 bg-background border border-border rounded-xl text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                  />
                  <Button
                    type="submit"
                    className="w-full sm:w-auto bg-[#C25F00] hover:bg-[#A85200] text-white font-heading font-semibold rounded-xl px-6"
                  >
                    {textDraft.trim() ? "Continue" : "Skip"}
                  </Button>
                </form>
              )}

              {/* Selectable Answer Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, opt.value)}
                      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-4 group ${
                        selected
                          ? "border-[#EA7C01] bg-[#EA7C01]/5"
                          : "border-border bg-card hover:border-primary hover:bg-muted/40"
                      }`}
                    >
                      <span className="text-sm font-medium text-foreground leading-snug">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Back Navigation */}
              <div className="pt-2 border-t border-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (questionIndex > 0) {
                      setTextDraft(answers[questions[questionIndex - 1].id] ?? "");
                      setQuestionIndex((prev) => prev - 1);
                    } else editContact();
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-heading font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Back
                </button>
                <span className="text-xs text-muted-foreground">
                  {currentQuestion.text ? "Type your answer or skip" : "Select an option to continue"}
                </span>
              </div>
            </div>
          )}

          {/* PHASE 3: RESULTS */}
          {phase === "result" && (
            <div className="space-y-6">
              {/* Verdict Banner */}
              <div
                className={`rounded-xl p-5 border ${
                  isEligible
                    ? "bg-[#0B1E36] text-white border-[#EA7C01]"
                    : "bg-muted/60 text-foreground border-border"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {isEligible ? (
                    <CheckCircle2 className="w-8 h-8 text-[#EA7C01] flex-shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="w-8 h-8 text-primary flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5">
                    <span
                      className={`text-xs font-heading font-bold uppercase tracking-[0.16em] ${
                        isEligible ? "text-[#EA7C01]" : "text-primary"
                      }`}
                    >
                      {isEligible ? "Great news" : "Let's find your route"}
                    </span>
                    <h3
                      className={`font-heading font-bold text-xl sm:text-2xl leading-snug ${
                        isEligible ? "text-white" : "text-foreground"
                      }`}
                    >
                      {isEligible
                        ? `You look like a strong match for ${config.shortTitle}`
                        : `${config.shortTitle} may not be your best way in, but another route could be`}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isEligible ? "text-white/80" : "text-muted-foreground"
                      }`}
                    >
                      {isEligible ? config.eligibleMessage : config.ineligibleMessage}
                    </p>
                  </div>
                </div>
              </div>

              {/* Booking comes first: the call is the goal of this screen */}
              {leadSent && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    We have your answers and will bring a plan for your exact situation to the
                    call. Final eligibility is confirmed once we have seen your documents.
                  </p>
                  <Button
                    asChild
                    size="lg"
                    className="h-auto min-h-11 w-full whitespace-normal rounded-xl px-4 text-center font-heading font-semibold sm:w-auto"
                  >
                    <a
                      onClick={() => track({ name: "consultation_click", source: "Canada checker" })}
                      href={consultationLink({
                        name: `${firstName} ${lastName}`,
                        email,
                        topic: "Canada 2027 pathways",
                        notes: `Eligibility check: ${config.shortTitle} (${isEligible ? "strong match" : "find another route"})`,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <CalendarDays aria-hidden="true" />
                      Book a Free 10-Minute Consultation
                    </a>
                  </Button>
                </div>
              )}

              {/* Eligible: concise plain-English next-steps summary */}
              {isEligible && requirements.length > 0 && (
                <div className="space-y-3">
                  <div>
                    <h4 className="font-heading font-bold text-base text-foreground">
                      What to start getting ready
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      On your call we will go through each one and tell you what to do first.
                    </p>
                  </div>
                  <ul className="border-t border-border">
                    {requirements.map((req) => (
                      <li
                        key={req}
                        className="py-2.5 border-b border-border flex items-start gap-2.5 text-sm text-foreground leading-snug"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* This route is closed today: say why, kindly */}
              {!isEligible && (
                <div className="space-y-3">
                  <h4 className="font-heading font-bold text-base text-foreground">
                    What to talk through on your call
                  </h4>
                  <ul className="border-t border-border">
                    {gapRows.map((row) => (
                      <li
                        key={row.id}
                        className="py-2.5 border-b border-border flex items-start gap-2.5 text-sm leading-snug"
                      >
                        <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">
                          <strong className="font-semibold">{row.criterion}:</strong>{" "}
                          <span className="text-muted-foreground">
                            {row.gapNote ?? row.answer}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Alternative Pathways */}
              {resultAlternatives.length > 0 && (!isEligible || isUkCitizen(profile)) && (
                <div className="space-y-2.5">
                  <p className="text-xs font-heading font-semibold uppercase tracking-wider text-muted-foreground">
                    Or check another 2027 route
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resultAlternatives.map((altId) => (
                      <button
                        key={altId}
                        type="button"
                        onClick={() => switchPathway(altId)}
                        className="p-3.5 rounded-xl border border-border bg-card hover:border-[#EA7C01] text-left transition-colors flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-sm font-heading font-semibold text-foreground">
                            {PATHWAY_CHECKERS[altId].shortTitle}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Run instant check
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIndex(0);
                    setAnswers({});
                    setLeadSent(false);
                    setPhase("questions");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retake this check
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CanadaEligibilityChecker;
