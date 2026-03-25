import { useState } from "react";
import { Droplet, Droplets, Heart, ChevronDown, Check, ShieldCheck, Activity, CopyPlus, History, Maximize2, Waves, MoreVertical, Sun } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceArea } from "recharts";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";

export default function Charts() {
  const [showComparison, setShowComparison] = useState(false);
  const [selectedCycles, setSelectedCycles] = useState<number[]>([3]);
  const [isOverlayMenuOpen, setIsOverlayMenuOpen] = useState(false);
  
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
      
      if (cycleNum === 4 && day > 21) {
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

      let bleeding = null;
      let mucus = null;
      let sensation = null;
      let cervix = null;
      let sex = null;

      if (cycleNum === 4) { // Only showing detailed signs for current cycle to prevent clutter
        if (day >= 1 && day <= 5) {
          if (day === 1 || day === 2) bleeding = "Heavy";
          else if (day === 3) bleeding = "Medium";
          else if (day === 4) bleeding = "Light";
          else if (day === 5) bleeding = "Spotting";
        } else if (day >= 10 && day <= 15) {
          if (day === 11 || day === 12) mucus = "Creamy";
          if (day === 13 || day === 14) mucus = "Wet";
          if (day === 15) mucus = "Egg White";
          
          if (day === 11 || day === 12) sensation = "Moist";
          if (day >= 13) sensation = "Slippery";
          
          if (day === 11) cervix = { pos: 'low', firm: 'firm', open: false };
          if (day === 12 || day === 13) cervix = { pos: 'med', firm: 'soft', open: false };
          if (day === 14 || day === 15) cervix = { pos: 'high', firm: 'soft', open: true };
          
          if (day === 10) sex = "Protected";
          if (day === 12) sex = "Unprotected-Withdrawal";
          if (day === 14) sex = "Unprotected-NoWithdrawal";
        } else if (day > 15) {
          mucus = "Dry";
          sensation = "Dry";
          cervix = { pos: 'low', firm: 'firm', open: false };
        }
      }

      data.push({
        cycleDay: day,
        temp: Number(temp.toFixed(2)),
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

  const currentCycle = generateCycleData(4);
  const cycle3 = generateCycleData(3);
  const cycle2 = generateCycleData(2);
  const cycle1 = generateCycleData(1);
  
  // Merge data based on selected comparison cycles
  const mergedData = currentCycle.map((day, i) => {
    const merged = { ...day };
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

  const renderSexIcon = (type: string | null) => {
    switch(type) {
      case "Unprotected-NoWithdrawal": 
        return <Heart className="w-3.5 h-3.5 text-destructive fill-destructive" />;
      case "Unprotected-Withdrawal": 
        return <Heart className="w-3.5 h-3.5 text-secondary-foreground fill-secondary-foreground" />;
      case "Protected": 
        return <ShieldCheck className="w-4 h-4 text-foreground/70" />;
      case "Other": 
        return <Activity className="w-3.5 h-3.5 text-muted-foreground" />;
      default: return null;
    }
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
            <Sheet open={isOverlayMenuOpen} onOpenChange={setIsOverlayMenuOpen}>
              <SheetTrigger asChild>
                <button 
                  className={`p-1.5 rounded-full transition-colors flex items-center gap-1.5 text-xs font-medium px-3 shadow-sm border
                    ${showComparison || selectedCycles.length > 0 ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
                  onClick={() => setShowComparison(true)}
                >
                  <History className="w-3.5 h-3.5" /> 
                  Compare
                </button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[40vh] rounded-t-[2rem]">
                <SheetHeader className="mb-6">
                  <SheetTitle className="font-serif">Overlay Previous Cycles</SheetTitle>
                  <SheetDescription>Select up to 4 previous cycles to compare temperature trends.</SheetDescription>
                </SheetHeader>
                <div className="space-y-3">
                  {[
                    { num: 3, label: "Cycle 3 (Feb - Mar)" },
                    { num: 2, label: "Cycle 2 (Jan - Feb)" },
                    { num: 1, label: "Cycle 1 (Dec - Jan)" }
                  ].map(c => (
                    <button 
                      key={c.num}
                      onClick={() => toggleCycle(c.num)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                        selectedCycles.includes(c.num) ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted'
                      }`}
                    >
                      <span className="font-medium">{c.label}</span>
                      {selectedCycles.includes(c.num) && <Check className="w-5 h-5 text-primary" />}
                    </button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </h1>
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
          <div className="flex h-40 mb-2 shrink-0 pr-10">
            <div className="w-14 shrink-0 flex flex-col justify-between py-2 text-[9px] text-muted-foreground font-semibold uppercase tracking-wider text-right pr-2">
              <span className="flex-1 flex items-center justify-end">Bleed</span>
              <span className="flex-1 flex items-center justify-end">Mucus</span>
              <span className="flex-1 flex items-center justify-end">Feel</span>
              <span className="flex-1 flex items-center justify-end">Cervix</span>
              <span className="flex-1 flex items-center justify-end">Sex</span>
            </div>
            
            <div className="flex-1 flex">
              {mergedData.map((day) => (
                <div key={day.cycleDay} className="flex-1 flex flex-col items-center justify-between border-r border-border/40 last:border-0 relative group py-2">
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
                  <div className="flex-1 flex items-center justify-center w-full min-h-[16px]" title={day.sex || ''}>{renderSexIcon(day.sex)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Graph Area */}
          <div className="h-[350px] w-full mt-2 relative border-t border-border/50 pt-2">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mergedData} margin={{ top: 10, right: 0, left: 14, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                
                <ReferenceArea y1={36.45} y2={36.46} fill="var(--color-primary)" fillOpacity={selectedCycles.length > 0 ? 0.1 : 0.3} />
                <ReferenceArea x1={1} x2={5} fill="var(--color-destructive)" fillOpacity={0.05} />
                <ReferenceArea x1={12} x2={16} fill="var(--color-primary)" fillOpacity={0.05} />
                <ReferenceArea x1={15} x2={15.1} fill="var(--color-primary)" fillOpacity={0.5} />

                <XAxis 
                  dataKey="cycleDay" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)', fontWeight: 500 }}
                  tickMargin={10}
                />
                
                <YAxis 
                  domain={['dataMin - 0.2', 'dataMax + 0.2']}
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)', fontWeight: 500 }}
                  tickFormatter={(val) => val.toFixed(1)}
                  width={35}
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
                  stroke="var(--color-foreground)" 
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: 'var(--color-background)', stroke: 'var(--color-foreground)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: 'var(--color-primary)', stroke: 'var(--color-background)', strokeWidth: 2 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
            
            {/* Axis Labels */}
            <div className="absolute bottom-1 left-0 right-10 text-center text-[9px] text-muted-foreground uppercase tracking-widest font-bold">
              Cycle Day
            </div>
            <div className="absolute top-1/2 right-0 translate-x-1/2 -rotate-90 text-[9px] text-muted-foreground uppercase tracking-widest font-bold origin-center">
              Temp (°C)
            </div>
          </div>
        </div>
      </div>

      {/* Chart Legend (Moved outside of horizontal scroll) */}
      <div className="mt-2 pt-4 border-t border-border/50 flex flex-col gap-3 pb-4 px-4 bg-card/50 rounded-t-3xl mx-2 shadow-sm">
         <div className="flex flex-wrap gap-x-3 gap-y-2 text-[8px] font-semibold text-muted-foreground uppercase tracking-wider justify-center">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-destructive/20 border border-destructive/30" /> Period</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-primary/20 border border-primary/30" /> Fertile Window</div>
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
              <span className="flex items-center gap-1"><Heart className="w-2.5 h-2.5 text-secondary-foreground fill-secondary-foreground" /> Unprotected (Withdrawal)</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-2.5 h-2.5 text-foreground/70" /> Protected</span>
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
          Previous Cycles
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
                <Maximize2 className="w-4 h-4 text-muted-foreground/50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}