import type { CanadaPicture } from "@/data/canadaRoutes";
import atlantic from "@/assets/canada/atlantic.webp";
import french from "@/assets/canada/french.webp";
import healthTrades from "@/assets/canada/health-trades.webp";
import holiday from "@/assets/canada/holiday.webp";
import move from "@/assets/canada/move.webp";
import nurses from "@/assets/canada/nurses.webp";
import provinces from "@/assets/canada/provinces.webp";
import teachers from "@/assets/canada/teachers.webp";
import towns from "@/assets/canada/towns.webp";
import study from "@/assets/pages/study-canada.webp";

export const CANADA_PICTURES: Record<CanadaPicture, { src: string; width: number; height: number }> = {
  atlantic: { src: atlantic, width: 880, height: 694 },
  french: { src: french, width: 880, height: 779 },
  "health-trades": { src: healthTrades, width: 880, height: 779 },
  holiday: { src: holiday, width: 880, height: 829 },
  move: { src: move, width: 880, height: 779 },
  nurses: { src: nurses, width: 880, height: 779 },
  provinces: { src: provinces, width: 880, height: 779 },
  study: { src: study, width: 880, height: 813 },
  teachers: { src: teachers, width: 880, height: 779 },
  towns: { src: towns, width: 880, height: 677 },
};
