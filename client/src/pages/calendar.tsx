import { Heart, Droplet } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { format } from "date-fns";

export default function Calendar() {
  const logs = useAppStore(state => state.logs);
  const setIsLogOpen = useAppStore(state => state.setIsLogOpen);
  const setSelectedLogDate = useAppStore(state => state.setSelectedLogDate);

  // Generate a few years of mock data
  const generateMonths = () => {
    const monthsData = [];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    // Generate from 2023 to 2025
    for (let year = 2023; year <= 2025; year++) {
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
  };

  const allMonths = generateMonths();
  
  // Basic mock cycle simulation: 28 day cycle
  const getCycleData = (year: number, month: number, day: number) => {
    // Format date string to check logs
    const dateStr = format(new Date(year, month, day), "yyyy-MM-dd");
    const log = logs[dateStr];

    // Arbitrary anchor date for the cycle for background prediction
    const anchor = new Date(2023, 0, 1).getTime();
    const current = new Date(year, month, day).getTime();
    const diffDays = Math.floor((current - anchor) / (1000 * 60 * 60 * 24));
    
    // Ensure positive modulo
    const cycleDay = ((diffDays % 28) + 28) % 28 + 1;
    
    // Override with actual logs if they exist
    const isBleeding = log?.bleeding && log.bleeding !== "none" ? true : false;
    const isFertile = cycleDay >= 12 && cycleDay <= 16; // Still mocked prediction
    const isOvulation = cycleDay === 15; // Still mocked prediction
    const hadSex = log?.sex && log.sex !== "none" ? true : false;

    return { cycleDay, isBleeding, isFertile, isOvulation, hadSex, dateStr };
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedLogDate(dateStr);
    setIsLogOpen(true);
  };

  // Scroll to current month on mount
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // In a real app we'd scroll to the actual current month
    // For mockup, let's scroll somewhere in the middle
    if (containerRef.current) {
      const scrollPos = (containerRef.current.scrollHeight / 3);
      containerRef.current.scrollTop = scrollPos;
    }
  }, []);

  return (
    <div ref={containerRef} className="p-6 pt-10 h-screen overflow-y-auto hide-scrollbar pb-32">
      <h1 className="text-3xl font-serif mb-6 sticky top-0 bg-background/90 backdrop-blur-sm z-10 py-2">Calendar</h1>
      
      <div className="space-y-10">
        {allMonths.map((month) => (
          <div key={month.id} className="bg-card rounded-3xl p-4 shadow-sm border border-border">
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
                const { cycleDay, isBleeding, isFertile, isOvulation, hadSex, dateStr } = getCycleData(month.year, month.monthIndex, day);

                return (
                  <div 
                    key={i} 
                    onClick={() => handleDayClick(dateStr)}
                    className={`flex flex-col items-center justify-start rounded-xl p-1 h-[60px] relative transition-colors cursor-pointer
                      ${isFertile ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted'}
                      ${isOvulation ? 'bg-primary/20 border-primary/40 shadow-sm' : ''}
                    `}
                  >
                    <span className="text-sm font-medium">{day}</span>
                    <span className="text-[9px] text-muted-foreground mt-0.5">CD{cycleDay}</span>
                    
                    <div className="flex gap-0.5 mt-auto pb-1">
                      {isBleeding && <Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" />}
                      {hadSex && <Heart className="w-2.5 h-2.5 text-secondary-foreground fill-secondary-foreground" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}