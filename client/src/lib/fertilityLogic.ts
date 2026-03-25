import { addDays, differenceInDays, isBefore, isAfter, isSameDay, parseISO } from "date-fns";

export type Bleeding = "none" | "spotting" | "light" | "medium" | "heavy";
export type CervicalMucus = "dry" | "creamy" | "wet" | "eggwhite";
export type CervicalHeight = "low" | "medium" | "high";
export type CervicalSoftness = "firm" | "soft";
export type CervicalOpenness = "closed" | "open";
export type Sex = "none" | "protected" | "unprotected" | "withdrawal";

export interface CervicalPosition {
  height: CervicalHeight;
  softness: CervicalSoftness;
  openness: CervicalOpenness;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  temperature?: number;
  bleeding: Bleeding;
  cervicalMucus: CervicalMucus | null;
  cervicalPosition?: CervicalPosition;
  symptoms: string[];
  sex: Sex;
}

export type Phase = "Menstrual" | "Follicular" | "Ovulatory" | "Luteal";
export type Confidence = "low" | "medium" | "high";

export interface FertilityInsight {
  phase: Phase;
  confidence: Confidence;
  shortDescription: string;
  supportTip: string;
  approachingPeriodSuggestion: string | null;
  ovulationTestSuggestion: string | null;
  pregnancyTestSuggestion: string | null;
}

export function determineFertilityInsights(previousDays: DailyLog[], todayStr: string): FertilityInsight {
  const todayDate = parseISO(todayStr);
  const sortedDays = [...previousDays].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const getRecentDays = (numDays: number) => {
    return sortedDays.filter(log => {
      const diff = differenceInDays(todayDate, parseISO(log.date));
      return diff >= 0 && diff < numDays;
    });
  };

  const todayLog = sortedDays.find(log => log.date === todayStr) || {
    date: todayStr,
    bleeding: "none" as Bleeding,
    cervicalMucus: null,
    symptoms: [],
    sex: "none" as Sex
  };

  const last3Days = getRecentDays(3);
  
  // 1. Determine Cycle Phase
  let phase: Phase = "Follicular";
  let confidence: Confidence = "low";

  const hasFertileMucusRecent = last3Days.some(log => log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
  
  let tempShiftConfirmed = false;
  let estimatedOvulationDate: string | null = null;
  
  if (sortedDays.length >= 9) {
    const tempsToCompare = last3Days.map(d => d.temperature).filter((t): t is number => t !== undefined);
    const prev6Temps = sortedDays.filter(log => {
        if (!last3Days[0]) return false;
        const diff = differenceInDays(parseISO(last3Days[0].date), parseISO(log.date));
        return diff > 0 && diff <= 6;
    }).map(d => d.temperature).filter((t): t is number => t !== undefined);

    if (tempsToCompare.length >= 3 && prev6Temps.length > 0) {
      const highestPrev = Math.max(...prev6Temps);
      if (tempsToCompare.every(t => t > highestPrev)) {
        tempShiftConfirmed = true;
      }
    }
  }

  const fertileMucusDays = sortedDays.filter(log => log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
  if (fertileMucusDays.length > 0) {
    estimatedOvulationDate = fertileMucusDays[fertileMucusDays.length - 1].date;
  }

  if (todayLog.bleeding !== "none") {
    phase = "Menstrual";
    confidence = "high";
  } else if (tempShiftConfirmed) {
    phase = "Luteal";
    confidence = "high";
  } else if (hasFertileMucusRecent) {
    phase = "Ovulatory";
    confidence = "medium";
  } else {
    phase = "Follicular";
    confidence = "medium";
  }

  let shortDescription = "";
  let supportTip = "";

  switch (phase) {
    case "Menstrual":
      shortDescription = "Your body is shedding and resetting.";
      supportTip = "Prioritize rest, warmth, and nourishment.";
      break;
    case "Follicular":
      shortDescription = "Energy is building as your body prepares for ovulation.";
      supportTip = "Great time for new ideas, movement, and fresh foods.";
      break;
    case "Ovulatory":
      shortDescription = "You may be in your fertile window.";
      supportTip = "Lean into connection, creativity and openness. Nourish yourself with light and hydrating foods.";
      break;
    case "Luteal":
      shortDescription = "Ovulation likely occurred and your body is shifting inward.";
      supportTip = "Focus on grounding, blood sugar balance, and slower rhythms.";
      break;
  }

  // 2. Approaching Period Suggestion
  let approachingPeriodSuggestion: string | null = null;
  if (estimatedOvulationDate) {
    const averageLutealLength = 14;
    const expectedPeriodStart = addDays(parseISO(estimatedOvulationDate), averageLutealLength);
    const daysUntilPeriod = differenceInDays(expectedPeriodStart, todayDate);
    
    if (daysUntilPeriod <= 3 && daysUntilPeriod >= 0 && todayLog.bleeding === "none") {
      approachingPeriodSuggestion = "Your period may start soon. This is a good time to prepare and check in with how your body feels.";
    }
  }

  // 3. Ovulation Test Suggestion
  let ovulationTestSuggestion: string | null = null;
  let cervixTrigger = false;
  if (todayLog.cervicalPosition) {
    const { height, softness, openness } = todayLog.cervicalPosition;
    if (height === "high" && softness === "soft" && openness === "open") cervixTrigger = true;
  }
  
  const painTrigger = todayLog.symptoms.includes("ovulationPain");

  if (hasFertileMucusRecent || cervixTrigger || painTrigger) {
    ovulationTestSuggestion = "You may be approaching or around ovulation. This could be a good time to take an ovulation test if you're tracking.";
  }

  // 4. Pregnancy Test Suggestion
  let pregnancyTestSuggestion: string | null = null;
  if (estimatedOvulationDate) {
    const ovDate = parseISO(estimatedOvulationDate);
    const fiveDaysBefore = addDays(ovDate, -5);
    
    const potentialConceptionDays = sortedDays.filter(log => {
      const logDate = parseISO(log.date);
      return (isSameDay(logDate, ovDate) || (isAfter(logDate, fiveDaysBefore) && isBefore(logDate, ovDate))) &&
             (log.sex === "unprotected" || log.sex === "withdrawal");
    });

    const potentialConception = potentialConceptionDays.length > 0;
    const daysSinceOvulation = differenceInDays(todayDate, ovDate);

    if (daysSinceOvulation >= 12 && daysSinceOvulation <= 18 && todayLog.bleeding === "none" && potentialConception) {
      pregnancyTestSuggestion = "If your period hasn’t started, you may consider taking a pregnancy test.";
    }
  }

  return {
    phase,
    confidence,
    shortDescription,
    supportTip,
    approachingPeriodSuggestion,
    ovulationTestSuggestion,
    pregnancyTestSuggestion
  };
}