import { useMemo } from "react";
import { Droplet, Info, Thermometer, Droplets, Target, Waves, Sun } from "lucide-react";
import { determineFertilityInsights, DailyLog, calculateCycleDay } from "@/lib/fertilityLogic";
import { format, subDays, addDays, parseISO, differenceInDays } from "date-fns";
import { useAppStore } from "@/lib/store";
import { MucusStretchIcon } from "@/components/Icons";

export default function Today() {
  const logs = useAppStore(state => state.logs);
  const setIsLogOpen = useAppStore(state => state.setIsLogOpen);
  const setSelectedLogDate = useAppStore(state => state.setSelectedLogDate);
  const userName = useAppStore(state => state.userName);
  const userBirthday = useAppStore(state => state.userBirthday);
  const todayStr = format(new Date(), "yyyy-MM-dd");
  
  const todayLog = logs[todayStr] || { 
    date: todayStr, 
    bleeding: "none", 
    cervicalMucus: null, 
    symptoms: [], 
    sex: "none" 
  };

  const isBirthday = useMemo(() => {
    if (!userBirthday) return false;
    const today = new Date();
    const [year, month, day] = userBirthday.split('-');
    if (!month || !day) return false;
    return today.getMonth() + 1 === parseInt(month) && today.getDate() === parseInt(day);
  }, [userBirthday]);

  const insights = useMemo(() => {
    const logsArray = Object.values(logs);
    return determineFertilityInsights(logsArray, todayStr);
  }, [logs, todayStr]);

  const currentCycleDay = useMemo(() => {
    const logsArray = Object.values(logs);
    return calculateCycleDay(logsArray, todayStr);
  }, [logs, todayStr]);

  const handleDayClick = (dateStr: string) => {
    setSelectedLogDate(dateStr);
    useAppStore.getState().setFocusedLogSection('all');
    setIsLogOpen(true);
  };

  const handleTileClick = (section: 'bleeding' | 'temp' | 'mucus' | 'feel' | 'cervix') => {
    setSelectedLogDate(todayStr);
    useAppStore.getState().setFocusedLogSection(section);
    setIsLogOpen(true);
  };

  // Helper functions to render icons correctly based on store data
  const renderMucusIcon = () => {
    switch(todayLog.cervicalMucus) {
      case "eggwhite": 
        return <MucusStretchIcon className="w-6 h-6 text-primary" />;
      case "wet": 
        return <Droplet className="w-6 h-6 text-primary/80 fill-primary/80" />;
      case "creamy": 
        return <div className="w-6 h-6 rounded-sm bg-foreground/30 blur-[1px]" />;
      case "dry": 
        return <Sun className="w-6 h-6 text-muted-foreground" />;
      default: 
        return <MucusStretchIcon className="w-6 h-6 text-muted-foreground/30" />;
    }
  };

  const renderSensationIcon = () => {
    // @ts-ignore
    switch(todayLog.sensation) {
      case "slippery": 
        return <Waves className="w-6 h-6 text-primary stroke-[2.5]" />;
      case "moist": 
        return <Droplets className="w-6 h-6 text-foreground/60" />;
      case "dry": 
        return <Sun className="w-6 h-6 text-muted-foreground" />;
      default: 
        return <Droplets className="w-6 h-6 text-muted-foreground/30" />;
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 pt-10 min-h-full">
      {isBirthday && (
        <div className="bg-primary/10 border border-primary/20 p-4 rounded-3xl text-center animate-in fade-in slide-in-from-top-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-xl translate-y-1/2 -translate-x-1/2" />
          <p className="text-primary font-serif text-xl font-medium relative z-10">
            🎉 Happy Birthday {userName ? userName : 'Soma Cycler'}!
          </p>
          <p className="text-sm text-foreground/80 mt-1 relative z-10">We're so glad you were born!</p>
        </div>
      )}

      {/* Header Info */}
      <header className="flex flex-col items-center justify-center text-center space-y-1 mb-2 relative">
        <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-primary/20 animate-ping" />
        <h2 className="text-xs font-bold text-primary uppercase tracking-[0.2em]">{insights.phase} Phase</h2>
        <h1 className="text-5xl font-serif font-light text-foreground tracking-tight">
          {currentCycleDay ? `Day ${currentCycleDay}` : 'Day --'}
        </h1>
        <p className="text-muted-foreground font-medium mt-1">{format(new Date(), "EEE, MMM d")}</p>
      </header>

      {/* Mini Weekly Strip */}
      <div className="flex justify-between items-center bg-card/50 backdrop-blur-sm p-3 rounded-3xl border border-border shadow-sm">
        {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
          const d = addDays(new Date(), offset);
          const dateStr = format(d, "yyyy-MM-dd");
          const dayNum = d.getDate();
          const dayName = format(d, "E").charAt(0);
          const isToday = offset === 0;
          
          return (
            <button 
              key={offset} 
              onClick={() => handleDayClick(dateStr)}
              className={`flex flex-col items-center justify-center w-10 h-12 rounded-2xl transition-all ${
                isToday ? 'bg-primary text-primary-foreground shadow-md scale-110 font-bold' : 
                'text-muted-foreground hover:bg-muted/50'
              }`}
            >
              <span className="text-[10px] opacity-80 uppercase">{dayName}</span>
              <span className="text-sm mt-0.5">{dayNum}</span>
              {logs[dateStr] && Object.keys(logs[dateStr]).length > 1 && !isToday && (
                <div className="w-1 h-1 rounded-full bg-primary mt-0.5" />
              )}
            </button>
          )
        })}
      </div>

      {/* Key Signs Dashboard */}
      <section className="grid grid-cols-2 gap-4">
        {/* Temp */}
        <button 
          onClick={() => handleTileClick('temp')}
          className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group hover:border-primary/50 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/10 p-3 rounded-full text-primary mb-1">
            <Thermometer className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Temp</h3>
            <p className="text-2xl font-serif">{todayLog.temperature ? `${todayLog.temperature.toFixed(2)}°C` : '--'}</p>
          </div>
        </button>

        {/* Cervical Mucus */}
        <button 
          onClick={() => handleTileClick('mucus')}
          className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group hover:border-primary/50 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/20 p-3 rounded-full text-primary mb-1 flex items-center justify-center h-12 w-12">
            {renderMucusIcon()}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Mucus</h3>
            <p className="text-lg font-serif capitalize">{todayLog.cervicalMucus || '--'}</p>
          </div>
        </button>

        {/* Sensation / Vaginal Feel */}
        <button 
          onClick={() => handleTileClick('feel')}
          className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-2 aspect-square relative overflow-hidden group hover:border-primary/50 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-secondary/20 p-3 rounded-full text-foreground mb-1 flex items-center justify-center h-12 w-12">
            {renderSensationIcon()}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Vaginal Feel</h3>
            {/* @ts-ignore */}
            <p className="text-lg font-serif capitalize">{todayLog.sensation || '--'}</p>
          </div>
        </button>

        {/* Cervix */}
        <button 
          onClick={() => handleTileClick('cervix')}
          className="bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex flex-col items-center justify-center text-center gap-1 aspect-square relative overflow-hidden group hover:border-primary/50 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-primary/10 p-3 rounded-full text-primary mb-1">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Cervix</h3>
          <p className="text-sm font-serif leading-tight">
            {todayLog.cervicalPosition ? (
              <>
                <span className="capitalize">{todayLog.cervicalPosition.height}</span><br/>
                <span className="capitalize">{todayLog.cervicalPosition.softness}</span><br/>
                <span className="capitalize">{todayLog.cervicalPosition.openness}</span>
              </>
            ) : '--'}
          </p>
        </button>

        {/* Period / Bleeding */}
        <button 
          onClick={() => handleTileClick('bleeding')}
          className="col-span-2 bg-card p-4 rounded-3xl border border-border/60 shadow-sm flex items-center gap-4 relative overflow-hidden group hover:border-destructive/50 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-destructive/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-destructive/10 p-3 rounded-full text-destructive shrink-0">
            <Droplet className="w-6 h-6 fill-destructive text-destructive" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Period</h3>
            <p className="text-xl font-serif capitalize text-foreground">{todayLog.bleeding !== 'none' ? todayLog.bleeding : 'No bleeding logged'}</p>
          </div>
        </button>
      </section>

      {/* Cycle Insights driven by logic */}
      <section className="bg-card rounded-3xl p-5 border shadow-sm space-y-4">
        <h3 className="font-serif text-lg text-foreground flex items-center gap-2 border-b border-border/50 pb-3">
          Daily Insights
        </h3>
        
        <div className="space-y-4 pt-1">
          <div>
            <p className="text-sm text-foreground/80 leading-relaxed font-medium">
              {insights.shortDescription} {insights.supportTip}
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