import { Heart, Droplet, ShieldCheck, ShieldHalf, Sparkles, X, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { format, parseISO, addDays, subDays } from "date-fns";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerClose } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { calculateCycleDay } from "@/lib/fertilityLogic";

export default function Calendar() {
  const logs = useAppStore(state => state.logs);
  const setIsLogOpen = useAppStore(state => state.setIsLogOpen);
  const setSelectedLogDate = useAppStore(state => state.setSelectedLogDate);

  const [endYear, setEndYear] = useState(new Date().getFullYear() + 5);
  
  // State for the Day Summary modal
  const [selectedDaySummary, setSelectedDaySummary] = useState<string | null>(null);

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
  
  const getCycleData = (year: number, month: number, day: number) => {
    // Format date string to check logs
    const dateStr = format(new Date(year, month, day), "yyyy-MM-dd");
    const log = logs[dateStr];
    
    // Use actual logic to calculate cycle day instead of mock
    const cycleDayNum = calculateCycleDay(Object.values(logs), dateStr);
    const cycleDay = cycleDayNum !== null ? cycleDayNum : '--';
    
    // Override with actual logs if they exist
    const isBleeding = log?.bleeding && log.bleeding !== "none" ? true : false;
    const isFertile = cycleDayNum !== null && cycleDayNum >= 12 && cycleDayNum <= 16; // Keep simple prediction for now based on actual cycle day
    const isOvulation = cycleDayNum === 15; // Keep simple prediction for now
    const hadSex = log?.sex && log.sex !== "none" ? true : false;
    const sexTypes = log?.sex ? (Array.isArray(log.sex) ? log.sex : [log.sex]) : [];

    return { cycleDay, isBleeding, isFertile, isOvulation, hadSex, sexTypes, dateStr };
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedDaySummary(dateStr);
  };

  const handlePrevDay = () => {
    if (selectedDaySummary) {
      const prev = subDays(parseISO(selectedDaySummary), 1);
      setSelectedDaySummary(format(prev, "yyyy-MM-dd"));
    }
  };

  const handleNextDay = () => {
    if (selectedDaySummary) {
      const next = addDays(parseISO(selectedDaySummary), 1);
      setSelectedDaySummary(format(next, "yyyy-MM-dd"));
    }
  };

  const handleEditLog = () => {
    if (selectedDaySummary) {
      setSelectedLogDate(selectedDaySummary);
      setSelectedDaySummary(null);
      setIsLogOpen(true);
    }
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
                  const { cycleDay, isBleeding, isFertile, isOvulation, hadSex, sexTypes, dateStr } = getCycleData(month.year, month.monthIndex, day);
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
                        {hadSex && sexTypes.map((type, idx) => {
                          if (type === 'unprotected') return <Heart key={idx} className="w-2.5 h-2.5 text-destructive fill-destructive" />;
                          if (type === 'withdrawal') return <Heart key={idx} className="w-2.5 h-2.5 text-destructive" />;
                          if (type === 'protected') return <ShieldCheck key={idx} className="w-2.5 h-2.5 text-foreground/70" />;
                          if (type === 'other') return <Sparkles key={idx} className="w-2.5 h-2.5 text-accent" />;
                          return null;
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Drawer open={!!selectedDaySummary} onOpenChange={(open) => !open && setSelectedDaySummary(null)}>
        <DrawerContent className="bg-background border-t border-border rounded-t-[2rem] p-6 pb-10">
          <DrawerHeader className="px-0 pt-0 text-left">
            <div className="flex justify-between items-center mb-4">
              <button 
                onClick={handlePrevDay}
                className="p-2 bg-muted rounded-full hover:bg-muted/80 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
              
              <div className="text-center">
                <DrawerTitle className="text-2xl font-serif">
                  {selectedDaySummary ? format(parseISO(selectedDaySummary), "MMM d, yyyy") : ""}
                </DrawerTitle>
                <DrawerDescription className="mt-1">
                  Cycle Day {selectedDaySummary ? getCycleData(parseISO(selectedDaySummary).getFullYear(), parseISO(selectedDaySummary).getMonth(), parseISO(selectedDaySummary).getDate()).cycleDay : '--'}
                </DrawerDescription>
              </div>

              <button 
                onClick={handleNextDay}
                className="p-2 bg-muted rounded-full hover:bg-muted/80 transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-foreground" />
              </button>
            </div>
            
            <div className="flex justify-end border-b border-border/50 pb-2">
              <DrawerClose asChild>
                <button className="p-1.5 bg-muted rounded-full hover:bg-muted/80 transition-colors text-muted-foreground">
                  <X className="w-4 h-4" />
                </button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="py-6 space-y-6">
            {selectedDaySummary && logs[selectedDaySummary] ? (
              <div className="grid grid-cols-2 gap-4">
                {logs[selectedDaySummary].bleeding && logs[selectedDaySummary].bleeding !== 'none' && (
                  <div className="bg-destructive/5 p-4 rounded-2xl border border-destructive/20 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-destructive">
                      <Droplet className="w-4 h-4 fill-destructive" />
                      <span className="text-xs font-bold uppercase tracking-wider">Bleeding</span>
                    </div>
                    <span className="font-serif capitalize text-lg text-foreground">{logs[selectedDaySummary].bleeding}</span>
                  </div>
                )}
                
                {logs[selectedDaySummary].temperature && (
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 flex flex-col gap-2">
                    <div className="text-primary text-xs font-bold uppercase tracking-wider">Temp</div>
                    <span className="font-serif text-lg text-foreground">{logs[selectedDaySummary].temperature}°C</span>
                  </div>
                )}

                {logs[selectedDaySummary].cervicalMucus && (
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 flex flex-col gap-2">
                    <div className="text-primary text-xs font-bold uppercase tracking-wider">Mucus</div>
                    <span className="font-serif capitalize text-lg text-foreground">{logs[selectedDaySummary].cervicalMucus}</span>
                  </div>
                )}

                {logs[selectedDaySummary].sex && logs[selectedDaySummary].sex !== 'none' && (
                  <div className="bg-secondary/10 p-4 rounded-2xl border border-secondary/20 flex flex-col gap-2">
                    <div className="text-foreground/70 text-xs font-bold uppercase tracking-wider">Sex</div>
                    <span className="font-serif capitalize text-lg text-foreground">
                      {Array.isArray(logs[selectedDaySummary].sex) 
                        ? logs[selectedDaySummary].sex.join(', ') 
                        : logs[selectedDaySummary].sex}
                    </span>
                  </div>
                )}

                {logs[selectedDaySummary].symptoms && logs[selectedDaySummary].symptoms.length > 0 && (
                  <div className="col-span-2 bg-card p-4 rounded-2xl border border-border flex flex-col gap-2">
                    <div className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Symptoms</div>
                    <div className="flex flex-wrap gap-1.5">
                      {logs[selectedDaySummary].symptoms.map((s: string) => (
                        <span key={s} className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {logs[selectedDaySummary].mood && logs[selectedDaySummary].mood.length > 0 && (
                  <div className="col-span-2 bg-card p-4 rounded-2xl border border-border flex flex-col gap-2">
                    <div className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Mood</div>
                    <div className="flex flex-wrap gap-1.5">
                      {logs[selectedDaySummary].mood.map((m: string) => (
                        <span key={m} className="bg-secondary/20 text-secondary-foreground text-xs px-2.5 py-1 rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-3xl border border-dashed border-border">
                <p>No data logged for this day yet.</p>
              </div>
            )}
          </div>

          <Button 
            className="w-full rounded-2xl py-6 text-lg font-medium shadow-md gap-2" 
            onClick={handleEditLog}
          >
            {selectedDaySummary && logs[selectedDaySummary] ? (
              <>Edit Daily Log</>
            ) : (
              <><Plus className="w-5 h-5" /> Add Log</>
            )}
          </Button>
        </DrawerContent>
      </Drawer>
    </div>
  );
}