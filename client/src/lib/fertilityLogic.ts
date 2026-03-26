import { addDays, differenceInDays, isBefore, isAfter, isSameDay, parseISO } from "date-fns";

export type Bleeding = "none" | "spotting" | "light" | "medium" | "heavy";
export type CervicalMucus = "dry" | "creamy" | "wet" | "eggwhite";
export type CervicalHeight = "low" | "medium" | "high";
export type CervicalSoftness = "firm" | "soft";
export type CervicalOpenness = "closed" | "open";
export type SexOption = "protected" | "unprotected" | "withdrawal" | "other";
export type Sex = "none" | SexOption | SexOption[];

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
  sensation?: string;
  symptoms: string[];
  tags?: string[];
  mood: string[];
  habits: string[];
  sex: Sex;
  ovulationTest?: "positive" | "negative" | null;
  pregnancyTest?: "positive" | "negative" | null;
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

export function calculateCycleDay(previousDays: DailyLog[], targetDateStr: string): number | null {
  const targetDate = parseISO(targetDateStr);
  const sortedDays = [...previousDays].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // sort descending (newest first)

  // Find the most recent day with bleeding (light, medium, heavy) BEFORE or ON the target date
  // Usually spotting doesn't count as day 1, but we can include it or not. Let's include light/medium/heavy.
  let cycleStartDay: DailyLog | undefined;
  
  for (const log of sortedDays) {
    if (isAfter(parseISO(log.date), targetDate)) continue;
    
    if (log.bleeding === 'light' || log.bleeding === 'medium' || log.bleeding === 'heavy') {
      // Need to check if it's the *start* of a period, but for cycle day we just need the most recent period start.
      // A period start is a bleeding day where the previous few days had NO bleeding.
      // For simplicity, let's just find the continuous block of bleeding and its first day.
      // Actually, standard way: find the most recent Day 1.
      // Let's trace backwards to find the start of that bleeding block.
      let currentLog = log;
      let checkDate = parseISO(log.date);
      
      while (true) {
        const prevDate = addDays(checkDate, -1);
        const prevDateStr = prevDate.toISOString().split('T')[0];
        const prevLog = sortedDays.find(l => l.date === prevDateStr);
        
        if (prevLog && (prevLog.bleeding === 'light' || prevLog.bleeding === 'medium' || prevLog.bleeding === 'heavy')) {
          checkDate = prevDate;
          currentLog = prevLog;
        } else {
          cycleStartDay = currentLog;
          break;
        }
      }
      break; // found the most recent cycle start
    }
  }

  if (!cycleStartDay) return null;

  return differenceInDays(targetDate, parseISO(cycleStartDay.date)) + 1;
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

  const todayLog: DailyLog = sortedDays.find(log => log.date === todayStr) || {
    date: todayStr,
    bleeding: "none",
    cervicalMucus: null,
    symptoms: [],
    mood: [],
    habits: [],
    sex: "none"
  };

  // 1. Determine Cycle Phase
  let phase: Phase = "Follicular";
  let confidence: Confidence = "low";

  if (todayLog.bleeding !== "none") {
    phase = "Menstrual";
    confidence = "high";
  } else {
    // Check Luteal: today + yesterday + 2 days ago all higher than previous 6-day high
    const tempToday = todayLog.temperature;
    const tempMinus1 = sortedDays.find(log => differenceInDays(todayDate, parseISO(log.date)) === 1)?.temperature;
    const tempMinus2 = sortedDays.find(log => differenceInDays(todayDate, parseISO(log.date)) === 2)?.temperature;

    let isLuteal = false;
    if (tempToday !== undefined && tempMinus1 !== undefined && tempMinus2 !== undefined) {
      const prev6Temps = sortedDays
        .filter(log => {
          const diff = differenceInDays(todayDate, parseISO(log.date));
          return diff >= 3 && diff <= 8;
        })
        .map(log => log.temperature)
        .filter((t): t is number => t !== undefined);
        
      if (prev6Temps.length > 0) {
        const prev6High = Math.max(...prev6Temps);
        if (tempToday > prev6High && tempMinus1 > prev6High && tempMinus2 > prev6High) {
          isLuteal = true;
        }
      }
    }

    if (isLuteal) {
      phase = "Luteal";
      confidence = "high";
    } else {
      // Check Ovulatory: Fertile mucus today or in the last 3 days, OR ovulation pain today
      const fertileMucusLogs = sortedDays.filter(log => {
        const diff = differenceInDays(todayDate, parseISO(log.date));
        return diff >= 0 && diff <= 3 && (log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
      });
      const hasFertileMucus = fertileMucusLogs.length > 0;
      const hasOvulationPain = todayLog.symptoms?.includes("ovulationPain") || false;

      if (hasFertileMucus || hasOvulationPain) {
        phase = "Ovulatory";
        confidence = "medium";
      } else {
        phase = "Follicular";
        confidence = "medium";
      }
    }
  }

  // Keep these for suggestions logic below
  const last3Days = getRecentDays(3);
  const hasFertileMucusRecent = last3Days.some(log => log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
  
  const fertileMucusDays = sortedDays.filter(log => log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
  let estimatedOvulationDate: string | null = null;
  if (fertileMucusDays.length > 0) {
    estimatedOvulationDate = fertileMucusDays[fertileMucusDays.length - 1].date;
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
      shortDescription = "You may be in your fertile window with peak energy and openness.";
      supportTip = "Lean into connection, creativity, and light, hydrating foods.";
      break;
    case "Luteal":
      shortDescription = "Ovulation likely occurred and your body is shifting inward.";
      supportTip = "Focus on grounding, blood sugar balance, and slower rhythms.";
      break;
  }

  let estimatedOvDateStr: string | null = null;
  // 2. Approaching Period Suggestion
  let approachingPeriodSuggestion: string | null = null;
  
  if (phase === "Luteal") {
    let lastFertileMucusDate: string | null = null;
    const allFertileMucusDays = sortedDays.filter(log => log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
    if (allFertileMucusDays.length > 0) {
      lastFertileMucusDate = allFertileMucusDays[allFertileMucusDays.length - 1].date;
    }

    let firstConfirmedTempRiseDate: string | null = null;
    for (let i = sortedDays.length - 3; i >= 6; i--) {
      const shiftDay = sortedDays[i];
      const dayPlus1 = sortedDays[i + 1];
      const dayPlus2 = sortedDays[i + 2];
      
      if (shiftDay.temperature !== undefined && dayPlus1.temperature !== undefined && dayPlus2.temperature !== undefined) {
        const prev6Temps = sortedDays.slice(i - 6, i).map(l => l.temperature).filter((t): t is number => t !== undefined);
        if (prev6Temps.length > 0) {
          const prev6High = Math.max(...prev6Temps);
          if (shiftDay.temperature > prev6High && dayPlus1.temperature > prev6High && dayPlus2.temperature > prev6High) {
            firstConfirmedTempRiseDate = shiftDay.date;
            break;
          }
        }
      }
    }

    estimatedOvDateStr = firstConfirmedTempRiseDate || lastFertileMucusDate;
    if (firstConfirmedTempRiseDate && lastFertileMucusDate) {
      estimatedOvDateStr = isAfter(parseISO(firstConfirmedTempRiseDate), parseISO(lastFertileMucusDate)) 
        ? firstConfirmedTempRiseDate 
        : lastFertileMucusDate;
    }

    if (estimatedOvDateStr) {
      const expectedPeriodStart = addDays(parseISO(estimatedOvDateStr), 14);
      const daysUntilPeriod = differenceInDays(expectedPeriodStart, todayDate);
      
      if (daysUntilPeriod <= 3 && daysUntilPeriod >= 0) {
        approachingPeriodSuggestion = "Your period may start soon. This is a good time to prepare and check in with how your body feels.";
      }
    }
  }

  // 3. Ovulation Test Suggestion
  let ovulationTestSuggestion: string | null = null;
  
  if (phase === "Follicular" || phase === "Ovulatory") {
    let cervixTrigger = false;
    if (todayLog.cervicalPosition) {
      const { height, softness, openness } = todayLog.cervicalPosition;
      if (height === "high" && softness === "soft" && openness === "open") cervixTrigger = true;
    }
    
    const painTrigger = todayLog.symptoms?.includes("ovulationPain") || false;
    
    const recentFertileMucus = sortedDays.filter(log => {
      const diff = differenceInDays(todayDate, parseISO(log.date));
      return diff >= 0 && diff <= 2 && (log.cervicalMucus === "wet" || log.cervicalMucus === "eggwhite");
    }).length > 0;

    let tempTrigger = false;
    if (todayLog.temperature) {
      const prev3to5Temps = sortedDays.filter(log => {
        const diff = differenceInDays(todayDate, parseISO(log.date));
        return diff >= 1 && diff <= 5;
      }).map(l => l.temperature).filter((t): t is number => t !== undefined);
      
      if (prev3to5Temps.length > 0) {
        const avgTemp = prev3to5Temps.reduce((a, b) => a + b, 0) / prev3to5Temps.length;
        if (todayLog.temperature > avgTemp) {
          tempTrigger = true;
        }
      }
    }

    if (recentFertileMucus || cervixTrigger || painTrigger || tempTrigger) {
      ovulationTestSuggestion = "This could be a good time to take an ovulation test if you're tracking.";
    }
  }

  // 4. Pregnancy Test Suggestion
  let pregnancyTestSuggestion: string | null = null;
  
  if (phase === "Luteal" && estimatedOvDateStr) {
    const ovDate = parseISO(estimatedOvDateStr);
    const daysSinceOvulation = differenceInDays(todayDate, ovDate);
    
    if (daysSinceOvulation >= 12 && daysSinceOvulation <= 18 && todayLog.bleeding === "none") {
      const fiveDaysBefore = addDays(ovDate, -5);
      const potentialConceptionDays = sortedDays.filter(log => {
        const logDate = parseISO(log.date);
        
        // Handle both string and array for sex types
        const hasRiskySex = Array.isArray(log.sex) 
          ? log.sex.includes("unprotected") || log.sex.includes("withdrawal")
          : log.sex === "unprotected" || log.sex === "withdrawal";
          
        return (isSameDay(logDate, ovDate) || (isAfter(logDate, fiveDaysBefore) && isBefore(logDate, ovDate))) &&
               hasRiskySex;
      });

      if (potentialConceptionDays.length > 0) {
        pregnancyTestSuggestion = "If your period hasn’t started, you may consider taking a pregnancy test.";
      }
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