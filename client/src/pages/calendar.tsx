import { Heart, Droplet, ShieldCheck, ShieldHalf, Sparkles } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { format } from "date-fns";

export default function Calendar() {
  const logs = useAppStore(state => state.logs);
  const setIsLogOpen = useAppStore(state => state.setIsLogOpen);
  const setSelectedLogDate = useAppStore(state => state.setSelectedLogDate);

  const [endYear, setEndYear] = useState(new Date().getFullYear() + 5);

  // Generate a few years of mock data starting from 2026
  const allMonths = useMemo(() => {
    const monthsData = [];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    for (let year = 2026; year <= endYear; year++) {
      for (let month = 0; month < 12; month++) {
        // Calculate days in month
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        // Day of week the month starts on (0 = Sunday, 6 = Saturday)
        const startDay = new Date(year, month, 1).getDay();
        
        monthsData.push({
          id: `${year}-${month}`,
          name: `${monthNames[month]}`,
          year: year,
          daysInMonth,
          startDay,
          monthIndex: month
        });
      }
    }
    return monthsData;
  }, [endYear]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    // If we're within 1000px of the bottom, generate 2 more years
    if (target.scrollHeight - target.scrollTop - target.clientHeight < 1000) {
      setEndYear(prev => prev + 2);
    }
  };
  
  // Basic mock cycle simulation: 28 day cycle
  const getCycleData = (year: number, month: number, day: number) => {
    // Format date string to check logs
    const dateStr = format(new Date(year, month, day), "yyyy-MM-dd");
    const log = logs[dateStr];

    // Arbitrary anchor date for the cycle for background prediction
    const anchor = new Date(2026, 0, 1).getTime();
    const current = new Date(year, month, day).getTime();
    const diffDays = Math.floor((current - anchor) / (1000 * 60 * 60 * 24));
    
    // Ensure positive modulo
    const cycleDay = ((diffDays % 28) + 28) % 28 + 1;
    
    // Override with actual logs if they exist
    const isBleeding = log?.bleeding && log.bleeding !== "none" ? true : false;
    const isFertile = cycleDay >= 12 && cycleDay <= 16; // Still mocked prediction
    const isOvulation = cycleDay === 15; // Still mocked prediction
    const hadSex = log?.sex && log.sex !== "none" ? true : false;
    const sexType = log?.sex;

    return { cycleDay, isBleeding, isFertile, isOvulation, hadSex, sexType, dateStr };
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedLogDate(dateStr);
    setIsLogOpen(true);
  };

  // Scroll to current month on mount
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const now = new Date();
    const currentMonthId = `month-${now.getFullYear()}-${now.getMonth()}`;
    
    setTimeout(() => {
      const element = document.getElementById(currentMonthId);
      if (element && containerRef.current) {
        // Calculate position considering sticky header
        const headerOffset = 100;
        const elementRect = element.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        
        const scrollTarget = elementRect.top - containerRect.top + containerRef.current.scrollTop - headerOffset;
        
        containerRef.current.scrollTo({
          top: Math.max(0, scrollTarget),
          behavior: 'auto'
        });
      }
    }, 100);
  }, []);

  return (
    <div 
      ref={containerRef} 
      onScroll={handleScroll}
      className="p-6 pt-10 h-screen overflow-y-auto hide-scrollbar pb-32"
    >
      <h1 className="text-3xl font-serif mb-6 sticky top-0 bg-background/90 backdrop-blur-sm z-10 py-2">Calendar</h1>
      
      <div className="space-y-10">
        {allMonths.map((month) => {
          const now = new Date();
          const isCurrentMonth = month.year === now.getFullYear() && month.monthIndex === now.getMonth();

          return (
            <div 
              key={month.id} 
              id={`month-${month.year}-${month.monthIndex}`}
              className={`bg-card rounded-3xl p-4 shadow-sm border ${isCurrentMonth ? 'border-primary/50' : 'border-border'}`}
            >
              <h2 className="text-lg font-serif mb-4 text-center">
                {month.name} <span className="text-muted-foreground ml-1">{month.year}</span>
              </h2>
              
              <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
                <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
              </div>
              
              <div className="grid grid-cols-7 gap-y-3 gap-x-1">
                {/* Empty slots for start of month */}
                {Array.from({ length: month.startDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square"></div>
                ))}
                
                {/* Days of month */}
                {Array.from({ length: month.daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const { cycleDay, isBleeding, isFertile, isOvulation, hadSex, sexType, dateStr } = getCycleData(month.year, month.monthIndex, day);
                  const isToday = dateStr === format(now, "yyyy-MM-dd");

                  return (
                    <div 
                      key={i} 
                      onClick={() => handleDayClick(dateStr)}
                      className={`flex flex-col items-center justify-start rounded-xl p-1 h-[60px] relative transition-colors cursor-pointer
                        ${isFertile ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted'}
                        ${isOvulation ? 'bg-primary/20 border-primary/40 shadow-sm' : ''}
                        ${isToday ? 'ring-2 ring-primary ring-offset-1 ring-offset-background' : ''}
                      `}
                    >
                      <span className={`text-sm font-medium ${isToday ? 'text-primary' : ''}`}>{day}</span>
                      <span className="text-[9px] text-muted-foreground mt-0.5">CD{cycleDay}</span>
                      
                      <div className="flex gap-0.5 mt-auto pb-1">
                        {isBleeding && <Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" />}
                        {hadSex && (
                          sexType === 'unprotected' ? <Heart className="w-2.5 h-2.5 text-destructive fill-destructive" /> :
                          sexType === 'withdrawal' ? <ShieldHalf className="w-2.5 h-2.5 text-secondary-foreground fill-secondary-foreground" /> :
                          sexType === 'protected' ? <ShieldCheck className="w-2.5 h-2.5 text-foreground/70" /> :
                          sexType === 'other' ? <Sparkles className="w-2.5 h-2.5 text-accent" /> :
                          <Heart className="w-2.5 h-2.5 text-secondary-foreground fill-secondary-foreground" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}