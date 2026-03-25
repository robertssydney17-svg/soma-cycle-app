import { useState, useMemo } from "react";
import { Droplet, Info, Thermometer, Droplets, Target, ChevronRight } from "lucide-react";
import { determineFertilityInsights, DailyLog } from "@/lib/fertilityLogic";
import { format, subDays, addDays } from "date-fns";

export default function Today() {
  // Generate some mock previous data to feed into the logic module
  const todayStr = format(new Date(), "yyyy-MM-dd");
  
  const mockPreviousDays: DailyLog[] = Array.from({ length: 14 }).map((_, i) => {
    const d = subDays(new Date(), 14 - i);
    const dayStr = format(d, "yyyy-MM-dd");
    return {
      date: dayStr,
      temperature: 36.2 + (Math.random() * 0.2),
      bleeding: i < 5 ? "medium" : "none", // period in first 5 days of mock data
      cervicalMucus: i > 10 ? "wet" : "dry",
      symptoms: [],
      sex: "none"
    } as DailyLog;
  });

  const insights = useMemo(() => {
    return determineFertilityInsights(mockPreviousDays, todayStr);
  }, [todayStr]);

  return (
    <div className="flex flex-col gap-6 p-6 pt-10 min-h-full">
      {/* Header Info */}
      <header className="flex flex-col items-center justify-center text-center space-y-1 mb-2 relative">
        <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-primary/20 animate-ping" />
        <h2 className="text-xs font-bold text-primary uppercase tracking-[0.2em]">{insights.phase} Phase</h2>
        <h1 className="text-5xl font-serif font-light text-foreground tracking-tight">Day 15</h1>
        <p className="text-muted-foreground font-medium mt-1">{format(new Date(), "EEE, MMM d")}</p>
      </header>

      {/* Mini Weekly Strip */}
      <div className="flex justify-between items-center bg-card/50 backdrop-blur-sm p-3 rounded-3xl border border-border shadow-sm">
        {[12, 13, 14, 15, 16, 17, 18].map((day, i) => {
          const isToday = day === 15;
          const isFertile = day >= 13 && day <= 17;
          return (
            <div 
              key={day} 
              className={`flex flex-col items-center justify-center w-10 h-12 rounded-2xl transition-all ${
                isToday ? 'bg-primary text-primary-foreground shadow-md scale-110 font-bold' : 
                isFertile ? 'bg-primary/10 text-foreground border border-primary/20' : 'text-muted-foreground'
              }`}
            >
              <span className="text-[10px] opacity-80 uppercase">{['S','M','T','W','T','F','S'][i]}</span>
              <span className="text-sm mt-0.5">{day}</span>
            </div>
          )
        })}
      </div>

      {/* 4 Key Signs Dashboard */}
      <section className="grid grid-cols-2 gap-4">
        {/* Temp */}
        <div className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/10 p-3 rounded-full text-primary mb-1">
            <Thermometer className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Temp</h3>
            <p className="text-2xl font-serif">36.50°C</p>
          </div>
        </div>

        {/* Cervical Mucus */}
        <div className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/20 p-3 rounded-full text-primary mb-1">
            <Droplet className="w-6 h-6 fill-primary/80" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Mucus</h3>
            <p className="text-lg font-serif">Wet</p>
          </div>
        </div>

        {/* Sensation */}
        <div className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-secondary/20 p-3 rounded-full text-foreground mb-1">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Sensation</h3>
            <p className="text-lg font-serif">Moist</p>
          </div>
        </div>

        {/* Cervix */}
        <div className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-1 aspect-square relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/10 p-3 rounded-full text-primary mb-1">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Cervix</h3>
          <p className="text-sm font-serif leading-tight">High<br/>Soft<br/>Open</p>
        </div>
      </section>

      {/* Dynamic Status Bar based on logic */}
      <div className={`p-4 rounded-3xl shadow-sm flex items-center justify-between border ${insights.phase === 'Ovulatory' ? 'bg-primary/10 border-primary/30 text-foreground' : 'bg-primary text-primary-foreground border-transparent'}`}>
        <div className="flex items-center gap-3 w-full">
          <Info className="w-6 h-6 shrink-0 opacity-80" />
          <div className="flex-1">
            <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-0.5">{insights.phase} Phase</h3>
            <p className="font-serif text-[15px] leading-tight pr-2">{insights.shortDescription}</p>
          </div>
          <ChevronRight className="w-5 h-5 shrink-0 opacity-50" />
        </div>
      </div>

      {/* Cycle Insights driven by logic */}
      <section className="bg-card rounded-3xl p-5 border shadow-sm space-y-4">
        <h3 className="font-serif text-lg text-foreground flex items-center gap-2 border-b border-border/50 pb-3">
          Daily Insights
        </h3>
        
        <div className="space-y-4 pt-1">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Support Tip</p>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {insights.supportTip}
            </p>
          </div>

          {insights.ovulationTestSuggestion && (
            <div className="bg-primary/5 p-3 rounded-2xl border border-primary/20">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Action</p>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {insights.ovulationTestSuggestion}
              </p>
            </div>
          )}

          {insights.pregnancyTestSuggestion && (
            <div className="bg-secondary/10 p-3 rounded-2xl border border-secondary/30">
              <p className="text-xs font-bold text-secondary-foreground uppercase tracking-wider mb-1">Action</p>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {insights.pregnancyTestSuggestion}
              </p>
            </div>
          )}

          {insights.approachingPeriodSuggestion && (
            <div className="bg-destructive/5 p-3 rounded-2xl border border-destructive/20">
              <p className="text-xs font-bold text-destructive uppercase tracking-wider mb-1">Heads up</p>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {insights.approachingPeriodSuggestion}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}