import { useState, useMemo } from "react";
import { Droplet, Droplets, Heart, ChevronDown, Check, ShieldCheck, ShieldHalf, Sparkles, CopyPlus, History, Maximize2, Waves, MoreVertical, Sun } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceArea, Tooltip } from "recharts";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { useAppStore } from "@/lib/store";
import { format, subDays } from "date-fns";

export default function Charts() {
  const [showComparison, setShowComparison] = useState(false);
  const [selectedCycles, setSelectedCycles] = useState<number[]>([]);
  const [isOverlayMenuOpen, setIsOverlayMenuOpen] = useState(false);
  const logs = useAppStore(state => state.logs);
  
  // Generate mock data for a 28-day cycle
  const generateCycleData = (cycleNum = 4) => {
    const data = [];
    // Slight variations based on cycle number for realistic look
    let baseTemp = 36.30 + ((cycleNum - 4) * 0.05); 
    
    for (let day = 1; day <= 28; day++) {
      const ovDay = 15 + (cycleNum % 2 === 0 ? 0 : 1);
      if (day === ovDay) {
        baseTemp += 0.3; // Temp shift
      }
      
      let temp = baseTemp + (Math.random() * 0.15 - 0.05);
      
      let bleeding = null;
      let mucus = null;
      let sensation = null;
      let cervix = null;
      let sex = null;

      // We'll replace the current cycle with real data from store if available
      if (cycleNum === 4) {
        // Today is cycle day 7 for mockup logic
        const currentCD = 7;
        const daysAgo = 28 - day;
        const d = subDays(new Date(), daysAgo - (28 - currentCD)); // Align currentCD to today
        const dateStr = format(d, "yyyy-MM-dd");
        const log = logs[dateStr];

        if (log) {
          temp = log.temperature || temp;
          if (log.bleeding !== "none") bleeding = log.bleeding.charAt(0).toUpperCase() + log.bleeding.slice(1);
          
          if (log.cervicalMucus === "eggwhite") mucus = "Egg White";
          else if (log.cervicalMucus) mucus = log.cervicalMucus.charAt(0).toUpperCase() + log.cervicalMucus.slice(1);
          
          // @ts-ignore
          if (log.sensation) sensation = log.sensation.charAt(0).toUpperCase() + log.sensation.slice(1);

          if (log.cervicalPosition) {
            cervix = {
              pos: log.cervicalPosition.height,
              firm: log.cervicalPosition.softness,
              open: log.cervicalPosition.openness === 'open'
            };
          }

          // @ts-ignore
          if (log.sex && log.sex !== "none") {
            const sexArray = Array.isArray(log.sex) ? log.sex : [log.sex];
            sex = sexArray.map(s => {
              if (s === "unprotected") return "Unprotected-NoWithdrawal";
              if (s === "withdrawal") return "Unprotected-Withdrawal";
              if (s === "protected") return "Protected";
              return "Other";
            });
          }
        }

        if (day > currentCD && !log) {
          data.push({
            cycleDay: day,
            temp: null,
            bleeding: null,
            mucus: null,
            sensation: null,
            cervix: null,
            sex: null,
          });
          continue;
        }
      }

      data.push({
        cycleDay: day,
        temp: Number(temp.toFixed(2)),
        // @ts-ignore
        [`tempPrev${cycleNum}`]: Number(temp.toFixed(2)), // Storing specific cycle temps
        bleeding,
        mucus,
        sensation,
        cervix,
        sex,
      });
    }
    return data;
  };

  const currentCycle = useMemo(() => generateCycleData(4), [logs]);
  const cycle3 = useMemo(() => generateCycleData(3), []);
  const cycle2 = useMemo(() => generateCycleData(2), []);
  const cycle1 = useMemo(() => generateCycleData(1), []);
  
  // Merge data based on selected comparison cycles
  const mergedData = currentCycle.map((day, i) => {
    const merged: any = { ...day };
    if (selectedCycles.includes(3)) merged.tempPrev3 = cycle3[i]?.tempPrev3;
    if (selectedCycles.includes(2)) merged.tempPrev2 = cycle2[i]?.tempPrev2;
    if (selectedCycles.includes(1)) merged.tempPrev1 = cycle1[i]?.tempPrev1;
    return merged;
  });

  const renderBleedingIcon = (type: string | null) => {
    switch(type) {
      case "Heavy": 
        return <div className="flex gap-[1px]"><Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" /><Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" /><Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" /></div>;
      case "Medium": 
        return <div className="flex gap-[1px]"><Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" /><Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" /></div>;
      case "Light": 
        return <Droplet className="w-2.5 h-2.5 text-destructive fill-destructive" />;
      case "Spotting": 
        return <Droplet className="w-2.5 h-2.5 text-destructive/50 fill-destructive/50" />;
      default: return null;
    }
  };

  const renderMucusIcon = (type: string | null) => {
    switch(type) {
      case "Egg White": 
        return <div className="flex -space-x-1"><Droplet className="w-3.5 h-3.5 text-primary fill-primary" /><Droplet className="w-3.5 h-3.5 text-primary fill-primary" /></div>;
      case "Wet": 
        return <Droplet className="w-3.5 h-3.5 text-primary/80 fill-primary/80" />;
      case "Creamy": 
        return <div className="w-3.5 h-3.5 rounded-sm bg-foreground/30 blur-[1px]" />;
      case "Dry": 
        return <Sun className="w-3.5 h-3.5 text-muted-foreground" />;
      default: return null;
    }
  };

  const renderSensationIcon = (type: string | null) => {
    switch(type) {
      case "Slippery": 
        return <Waves className="w-4 h-4 text-primary stroke-[2.5]" />;
      case "Moist": 
        return <Droplets className="w-3.5 h-3.5 text-foreground/60" />;
      case "Dry": 
        return <Sun className="w-3.5 h-3.5 text-muted-foreground" />;
      default: return null;
    }
  };

  const renderSexIcon = (type: string[] | string | null | any) => {
    if (!type) return null;
    const types = Array.isArray(type) ? type : [type];
    if (types.length === 0) return null;

    return (
      <div className="flex -space-x-1">
        {types.map((t, i) => {
          switch(t) {
            case "Unprotected-NoWithdrawal": 
              return <Heart key={i} className="w-3.5 h-3.5 text-destructive fill-destructive relative z-10" />;
            case "Unprotected-Withdrawal": 
              return <Heart key={i} className="w-3.5 h-3.5 text-destructive relative z-20" />;
            case "Protected": 
              return <ShieldCheck key={i} className="w-4 h-4 text-foreground/70 relative z-30" />;
            case "Other": 
              return <Sparkles key={i} className="w-3.5 h-3.5 text-accent relative z-40" />;
            default: return null;
          }
        })}
      </div>
    );
  };

  const renderCervixIcon = (data: any) => {
    if (!data) return null;
    let yOffset = "translate-y-0";
    if (data.pos === 'low') yOffset = "translate-y-[6px]";
    if (data.pos === 'high') yOffset = "-translate-y-[6px]";

    const isFirm = data.firm === 'firm';
    const isOpen = data.open;

    return (
      <div className={`w-3 h-3 rounded-full flex items-center justify-center transform ${yOffset} transition-all
        ${isFirm ? 'border-[3px] border-foreground' : 'border border-foreground/30 border-dashed'}
        ${!isOpen ? (isFirm ? 'bg-foreground' : 'bg-foreground/40') : 'bg-transparent'}
      `} />
    );
  };

  const toggleCycle = (cycle: number) => {
    setSelectedCycles(prev => 
      prev.includes(cycle) ? prev.filter(c => c !== cycle) : [...prev, cycle]
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-32">
      {/* Header Info */}
      <header className="p-4 flex justify-between items-start shrink-0 z-10 bg-background/90 backdrop-blur-sm sticky top-0">
        <div>
          <h1 className="text-3xl font-serif flex items-center gap-3">
            Charts 
          </h1>
          {showComparison && <p className="text-xs text-primary font-medium mt-1">Overlaying Cycle 3</p>}
        </div>
        <div className="text-right">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-0.5">Cycle 4</h2>
          <p className="text-xs text-muted-foreground">Mar 19 - Apr 15</p>
        </div>
      </header>

      {/* Main Chart Area */}
      <div className="w-full overflow-x-auto hide-scrollbar">
        <div className="min-w-[800px] flex flex-col px-4 pb-4">
          
          {/* Top Signs Trackers Row */}
          <div className="flex h-40 shrink-0 relative">
            <div className="absolute left-0 w-[40px] h-full flex flex-col justify-between py-2 text-[9px] text-muted-foreground font-semibold uppercase tracking-wider text-right pr-2 z-10 bg-background/90 backdrop-blur-sm">
              <span className="flex-1 flex items-center justify-end">Bleed</span>
              <span className="flex-1 flex items-center justify-end">Mucus</span>
              <span className="flex-1 flex items-center justify-end">Feel</span>
              <span className="flex-1 flex items-center justify-end">Cervix</span>
              <span className="flex-1 flex items-center justify-end">Sex</span>
            </div>
            
            <div className="flex-1 relative" style={{ marginLeft: '50px', marginRight: '30px' }}>
              {mergedData.map((day, i) => {
                // Adjust left position to account for the points being inset slightly due to Recharts' default padding
                // In Recharts with point scale, the points are distributed from 0 to 100% of the drawable width.
                const leftPos = `${(i / (mergedData.length - 1)) * 100}%`;
                return (
                  <div 
                    key={day.cycleDay} 
                    className="absolute top-0 bottom-0 flex flex-col items-center justify-between group py-2"
                    style={{ left: leftPos, transform: 'translateX(-50%)', width: '28px' }}
                  >
                    {/* Vertical guideline */}
                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-border/40 -z-10" />

                    {/* Background Highlights */}
                    {day.cycleDay >= 1 && day.cycleDay <= 5 && <div className="absolute inset-0 bg-destructive/5 -z-10" />}
                    {day.cycleDay >= 12 && day.cycleDay <= 16 && <div className="absolute inset-0 bg-primary/5 -z-10" />}

                    {/* Signs Icons */}
                    <div className="flex-1 flex items-center justify-center w-full min-h-[16px]" title={day.bleeding || ''}>{renderBleedingIcon(day.bleeding)}</div>
                    <div className="flex-1 flex items-center justify-center w-full min-h-[16px]" title={day.mucus || ''}>{renderMucusIcon(day.mucus)}</div>
                    <div className="flex-1 flex items-center justify-center w-full min-h-[16px]" title={day.sensation || ''}>{renderSensationIcon(day.sensation)}</div>
                    <div className="flex-1 flex items-center justify-center w-full bg-muted/20 relative min-h-[16px]" title={day.cervix ? `${day.cervix.pos}, ${day.cervix.firm}, ${day.cervix.open ? 'open' : 'closed'}` : ''}>
                       <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-border/40 -translate-y-1/2" />
                       {renderCervixIcon(day.cervix)}
                    </div>
                    <div className="flex-1 flex items-center justify-center w-full min-h-[16px]" title={Array.isArray(day.sex) ? day.sex.join(', ') : day.sex || ''}>{renderSexIcon(day.sex)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Graph Area */}
          <div className="h-[350px] w-full mt-2 relative border-t border-border/50 pt-2">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mergedData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                
                <ReferenceArea y1={36.45} y2={36.46} fill="var(--color-primary)" fillOpacity={selectedCycles.length > 0 ? 0.1 : 0.3} />
                <ReferenceArea x1={1} x2={5} fill="var(--color-destructive)" fillOpacity={0.05} />
                <ReferenceArea x1={12} x2={16} fill="var(--color-primary)" fillOpacity={0.05} />
                <ReferenceArea x1={15} x2={15.1} fill="var(--color-primary)" fillOpacity={0.5} />

                <XAxis 
                  dataKey="cycleDay" 
                  scale="point"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)', fontWeight: 500 }}
                  tickMargin={10}
                  padding={{ left: 10, right: 10 }}
                />
                
                <YAxis 
                  domain={['dataMin - 0.2', 'dataMax + 0.2']}
                  orientation="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)', fontWeight: 500 }}
                  tickFormatter={(val) => val.toFixed(1)}
                  width={40}
                  tickMargin={5}
                />
                
                {/* Previous Cycle Lines */}
                {selectedCycles.includes(3) && (
                  <Line type="monotone" dataKey="tempPrev3" stroke="var(--color-muted-foreground)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={false} connectNulls={false} opacity={0.5} />
                )}
                {selectedCycles.includes(2) && (
                  <Line type="monotone" dataKey="tempPrev2" stroke="var(--color-accent)" strokeWidth={1.5} strokeDasharray="3 3" dot={false} activeDot={false} connectNulls={false} opacity={0.6} />
                )}
                {selectedCycles.includes(1) && (
                  <Line type="monotone" dataKey="tempPrev1" stroke="var(--color-secondary)" strokeWidth={1.5} strokeDasharray="5 5" dot={false} activeDot={false} connectNulls={false} opacity={0.6} />
                )}

                {/* Current Cycle Line */}
                <Line 
                  type="monotone" 
                  dataKey="temp" 
                  name="Current"
                  stroke="var(--color-foreground)" 
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: 'var(--color-background)', stroke: 'var(--color-foreground)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: 'var(--color-primary)', stroke: 'var(--color-background)', strokeWidth: 2 }}
                  connectNulls={false}
                />
                
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border border-border p-2 rounded-lg shadow-md text-xs z-50">
                          <p className="font-semibold mb-1 text-foreground/70">CD {label}</p>
                          {payload.map((entry: any, index: number) => (
                            <p key={index} className="font-medium flex items-center gap-1.5" style={{ color: entry.color }}>
                              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                              {entry.name}: {Number(entry.value).toFixed(2)}°C
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                  cursor={{ stroke: 'var(--color-border)', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
              </LineChart>
            </ResponsiveContainer>
            
            {/* Axis Labels */}
            <div className="absolute bottom-1 left-0 right-10 text-center text-[9px] text-muted-foreground uppercase tracking-widest font-bold">
              Cycle Day
            </div>
            <div className="absolute top-1/2 left-1 -rotate-90 text-[9px] text-muted-foreground uppercase tracking-widest font-bold origin-center">
              Temp (°C)
            </div>
          </div>
        </div>
      </div>

      {/* Chart Legend (Moved outside of horizontal scroll) */}
      <div className="mt-2 pt-4 border-t border-border/50 flex flex-col gap-3 pb-4 px-4 bg-card/50 rounded-t-3xl mx-2 shadow-sm">
         <div className="flex flex-wrap gap-x-3 gap-y-2 text-[8px] font-semibold text-muted-foreground uppercase tracking-wider justify-center">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-destructive/20 border border-destructive/30" /> Period</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-primary/20 border border-primary/30" /> Estimated Fertile Window</div>
         </div>

         <div className="grid grid-cols-1 gap-4 text-[8px] font-semibold text-muted-foreground uppercase tracking-wider mt-2">
            {/* Bleed */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-foreground/70 w-full mb-0.5">Bleeding:</span>
              <span className="flex items-center gap-1"><div className="flex gap-[1px]"><Droplet className="w-2 h-2 text-destructive fill-destructive" /><Droplet className="w-2 h-2 text-destructive fill-destructive" /><Droplet className="w-2 h-2 text-destructive fill-destructive" /></div> Heavy</span>
              <span className="flex items-center gap-1"><div className="flex gap-[1px]"><Droplet className="w-2 h-2 text-destructive fill-destructive" /><Droplet className="w-2 h-2 text-destructive fill-destructive" /></div> Medium</span>
              <span className="flex items-center gap-1"><Droplet className="w-2 h-2 text-destructive fill-destructive" /> Light</span>
              <span className="flex items-center gap-1"><Droplet className="w-2 h-2 text-destructive/50 fill-destructive/50" /> Spotting</span>
            </div>

            {/* Mucus */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-foreground/70 w-full mb-0.5">Mucus:</span>
              <span className="flex items-center gap-1"><div className="flex -space-x-1"><Droplet className="w-2.5 h-2.5 text-primary fill-primary" /><Droplet className="w-2.5 h-2.5 text-primary fill-primary" /></div> Egg White</span>
              <span className="flex items-center gap-1"><Droplet className="w-2.5 h-2.5 text-primary/80 fill-primary/80" /> Wet</span>
              <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-sm bg-foreground/30 blur-[1px]" /> Creamy</span>
              <span className="flex items-center gap-1"><Sun className="w-2.5 h-2.5 text-muted-foreground" /> Dry</span>
            </div>

            {/* Feel */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-foreground/70 w-full mb-0.5">Feel:</span>
              <span className="flex items-center gap-1"><Waves className="w-3 h-3 text-primary stroke-[2.5]" /> Slippery</span>
              <span className="flex items-center gap-1"><Droplets className="w-2.5 h-2.5 text-foreground/60" /> Moist</span>
              <span className="flex items-center gap-1"><Sun className="w-2.5 h-2.5 text-muted-foreground" /> Dry</span>
            </div>

            {/* Sex */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-foreground/70 w-full mb-0.5">Sex:</span>
              <span className="flex items-center gap-1"><Heart className="w-2.5 h-2.5 text-destructive fill-destructive" /> Unprotected (No Withdrawal)</span>
              <span className="flex items-center gap-1"><Heart className="w-2.5 h-2.5 text-destructive" /> Unprotected (Withdrawal)</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-2.5 h-2.5 text-foreground/70" /> Protected</span>
              <span className="flex items-center gap-1"><Sparkles className="w-2.5 h-2.5 text-accent" /> Other</span>
            </div>
            
            {/* Cervix */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-foreground/70 w-full mb-0.5">Cervix:</span>
              <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-full bg-foreground border border-foreground" /> Closed</span>
              <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-full border border-foreground" /> Open</span>
              <span className="flex items-center gap-1 ml-2"><div className="w-2.5 h-2.5 rounded-full border-[3px] border-foreground" /> Firm</span>
              <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-full border border-foreground/30 border-dashed" /> Soft</span>
            </div>
         </div>
      </div>

      {/* Mini Charts / History List */}
      <div className="px-4 py-6 space-y-4">
        <h3 className="text-sm font-serif text-muted-foreground uppercase tracking-widest flex justify-between items-center">
          Compare Previous Cycles
          <span className="text-xs font-sans normal-case text-muted-foreground/60">{selectedCycles.length} overlaying</span>
        </h3>
        
        <div className="space-y-3">
          {[
            { id: 3, len: 29, pLen: 5, ov: 15, dates: "Feb 18 - Mar 18", checked: selectedCycles.includes(3) },
            { id: 2, len: 28, pLen: 4, ov: 14, dates: "Jan 21 - Feb 17", checked: selectedCycles.includes(2) },
            { id: 1, len: 31, pLen: 6, ov: 16, dates: "Dec 21 - Jan 20", checked: selectedCycles.includes(1) }
          ].map(cycle => (
            <div key={cycle.id} className={`bg-card p-4 rounded-3xl border shadow-sm flex items-center justify-between cursor-pointer transition-all ${cycle.checked ? 'border-primary ring-1 ring-primary/20' : 'border-border hover:border-primary/50'}`} onClick={() => toggleCycle(cycle.id)}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center ${cycle.checked ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  <span className="text-[10px] font-bold uppercase">Cyc</span>
                  <span className="text-xl font-serif leading-none">{cycle.id}</span>
                </div>
                <div>
                  <p className="font-medium text-sm">{cycle.dates}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {cycle.len} days • Ov: CD{cycle.ov} • Period: {cycle.pLen}d
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${cycle.checked ? 'bg-primary border-primary text-primary-foreground' : 'border-border bg-transparent'}`}>
                  {cycle.checked && <Check className="w-3 h-3" />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}