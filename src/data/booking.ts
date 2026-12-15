/**
 * Free 10-minute consultation on Cal.com (reindolf@cohbyconsult.com).
 * Availability checks the Cohby, Clore and personal Google calendars for conflicts.
 */
export const CONSULTATION_BOOKING_URL = "https://cal.com/reindolfatcohby/consultation";

export type ConsultationTopic =
  | "Canada 2027 pathways"
  | "UK Skilled Worker sponsorship"
  | "Studying abroad"
  | "Something else";

/** Booking link with the visitor's details pre-filled on the Cal.com form. */
export const consultationLink = (prefill: {
  name?: string;
  email?: string;
  topic?: ConsultationTopic;
  notes?: string;
}): string => {
  const params = new URLSearchParams();
  if (prefill.name?.trim()) params.set("name", prefill.name.trim());
  if (prefill.email?.trim()) params.set("email", prefill.email.trim());
  if (prefill.topic) params.set("topic", prefill.topic);
  if (prefill.notes?.trim()) params.set("notes", prefill.notes.trim().slice(0, 300));
  const query = params.toString();
  return query ? `${CONSULTATION_BOOKING_URL}?${query}` : CONSULTATION_BOOKING_URL;
};
