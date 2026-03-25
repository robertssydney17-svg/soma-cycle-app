import { useState } from "react";
import { Droplet, Wind, Heart, Target, ChevronLeft, ChevronRight, ShieldCheck, Activity, CopyPlus, History, Maximize2, Waves } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceArea } from "recharts";

export default function Charts() {
  const [showComparison, setShowComparison] = useState(false);
  
  // Generate mock data for a 28-day cycle
  const generateCycleData = (isPrevious = false) => {
    const data = [];
    let baseTemp = isPrevious ? 36.25 : 36.30;
    
    for (let day = 1; day <= 28; day++) {
      const ovDay = isPrevious ? 16 : 15;
      if (day === ovDay) {
        baseTemp += 0.3; // Temp shift
      }
      
      let temp = baseTemp + (Math.random() * 0.15 - 0.05);
      
      if (!isPrevious && day > 21) {
        data.push({
          cycleDay: day,
          temp: null,
          mucus: null,
          sensation: null,
          cervix: null,
          sex: null,
        });
        continue;
      }

      let mucus = null;
      let sensation = null;
      let cervix = null;
      let sex = null;

      if (!isPrevious) {
        if (day >= 1 && day <= 5) {
          // Period
        } else if (day >= 10 && day <= 15) {
          // Fertile window approach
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
          // Luteal phase
          mucus = "Dry";
          sensation = "Dry";
          cervix = { pos: 'low', firm: 'firm', open: false };
        }
      }

      data.push({
        cycleDay: day,
        temp: Number(temp.toFixed(2)),
        tempPrev: isPrevious ? Number(temp.toFixed(2)) : undefined, 
        mucus,
        sensation,
        cervix,
        sex,
      });
    }
    return data;
  };

  const currentCycle = generateCycleData(false);
  const previousCycle = generateCycleData(true);
  
  const mergedData = currentCycle.map((day, i) => ({
    ...day,
    tempPrev: previousCycle[i]?.temp
  }));

  const renderMucusIcon = (type: string | null) => {
    switch(type) {
      case "Egg White": 
        return <div className="flex -space-x-1"><Droplet className="w-3.5 h-3.5 text-primary fill-primary" /><Droplet className="w-3.5 h-3.5 text-primary fill-primary" /></div>;
      case "Wet": 
        return <Droplet className="w-3.5 h-3.5 text-primary/80 fill-primary/80" />;
      case "Creamy": 
        return <div className="w-3.5 h-3.5 rounded-sm bg-foreground/30 blur-[1px]" />;
      case "Dry": 
        return <div className="text-[7px] font-bold text-muted-foreground uppercase tracking-tighter">DRY</div>;
      default: return null;
    }
  };

  const renderSensationIcon = (type: string | null) => {
    switch(type) {
      case "Slippery": 
        return <Waves className="w-4 h-4 text-primary stroke-[2.5]" />;
      case "Moist": 
        return <Wind className="w-3.5 h-3.5 text-foreground/60" />;
      case "Dry": 
        return <div className="text-[7px] font-bold text-muted-foreground uppercase tracking-tighter">DRY</div>;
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
    
    // Position vertically
    let yOffset = "translate-y-0";
    if (data.pos === 'low') yOffset = "translate-y-[6px]";
    if (data.pos === 'high') yOffset = "-translate-y-[6px]";

    const isFirm = data.firm === 'firm';
    const isOpen = data.open;

    return (
      <div className={`w-2.5 h-2.5 rounded-full flex items-center justify-center transform ${yOffset} transition-all
        ${isFirm ? 'border-[2px] border-foreground' : 'border border-foreground/40'}
        ${!isOpen ? (isFirm ? 'bg-foreground' : 'bg-foreground/50') : 'bg-transparent'}
      `} />
    );
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden pb-20">
      {/* Header Info */}
      <header className="p-4 flex justify-between items-start shrink-0">
        <div>
          <h1 className="text-3xl font-serif flex items-center gap-3">
            Charts 
            <button 
              onClick={() => setShowComparison(!showComparison)}
              className={`p-1.5 rounded-full transition-colors flex items-center gap-1.5 text-xs font-medium px-3 shadow-sm border
                ${showComparison ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
            >
              <History className="w-3.5 h-3.5" /> 
              {showComparison ? 'Comparing' : 'Compare'}
            </button>
          </h1>
          {showComparison && <p className="text-xs text-primary font-medium mt-1">Overlaying Cycle 3</p>}
        </div>
        <div className="text-right">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-0.5">Cycle 4</h2>
          <p className="text-xs text-muted-foreground">Mar 19 - Apr 15</p>
        </div>
      </header>

      {/* Main Chart Area */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden hide-scrollbar relative">
        <div className="min-w-[800px] h-full flex flex-col px-4 pb-4">
          
          {/* Top Signs Trackers Row */}
          <div className="flex h-32 mb-2 shrink-0 pr-10">
            <div className="w-12 shrink-0 flex flex-col justify-between py-1.5 text-[9px] text-muted-foreground font-semibold uppercase tracking-wider text-right pr-2">
              <span className="flex-1 flex items-center justify-end">Mucus</span>
              <span className="flex-1 flex items-center justify-end">Sens</span>
              <span className="flex-1 flex items-center justify-end">Cervix</span>
              <span className="flex-1 flex items-center justify-end">Sex</span>
            </div>
            
            <div className="flex-1 flex">
              {mergedData.map((day) => (
                <div key={day.cycleDay} className="flex-1 flex flex-col items-center justify-between border-r border-border/40 last:border-0 relative group py-1.5">
                  {/* Background Highlights */}
                  {day.cycleDay >= 1 && day.cycleDay <= 5 && <div className="absolute inset-0 bg-destructive/5 -z-10" />}
                  {day.cycleDay >= 12 && day.cycleDay <= 16 && <div className="absolute inset-0 bg-primary/5 -z-10" />}

                  {/* Signs Icons */}
                  <div className="flex-1 flex items-center justify-center w-full" title={day.mucus || ''}>{renderMucusIcon(day.mucus)}</div>
                  <div className="flex-1 flex items-center justify-center w-full" title={day.sensation || ''}>{renderSensationIcon(day.sensation)}</div>
                  <div className="flex-1 flex items-center justify-center w-full bg-muted/20 relative" title={day.cervix ? `${day.cervix.pos}, ${day.cervix.firm}, ${day.cervix.open ? 'open' : 'closed'}` : ''}>
                     {/* Horizontal line to show "medium" level for cervix position context */}
                     <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-border/40 -translate-y-1/2" />
                     {renderCervixIcon(day.cervix)}
                  </div>
                  <div className="flex-1 flex items-center justify-center w-full" title={day.sex || ''}>{renderSexIcon(day.sex)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Graph Area */}
          <div className="flex-1 min-h-[350px] w-full mt-2 relative border-t border-border/50 pt-2">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mergedData} margin={{ top: 10, right: 0, left: 14, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                
                <ReferenceArea y1={36.45} y2={36.46} fill="var(--color-primary)" fillOpacity={showComparison ? 0.1 : 0.3} />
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
                
                {/* Previous Cycle Line (Conditional) */}
                {showComparison && (
                  <Line 
                    type="monotone" 
                    dataKey="tempPrev" 
                    stroke="var(--color-muted-foreground)" 
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 2, fill: 'var(--color-muted-foreground)', strokeWidth: 0 }}
                    activeDot={false}
                    connectNulls={false}
                  />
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
      
      {/* Chart Legend / Controls fixed at bottom above nav */}
      <div className="fixed bottom-[72px] md:bottom-[80px] left-0 right-0 w-full md:max-w-md md:mx-auto bg-background/95 backdrop-blur-md border-t border-border py-2 px-4 flex flex-col gap-1.5 z-40">
         <div className="flex flex-wrap gap-x-3 gap-y-1 text-[8px] font-semibold text-muted-foreground uppercase tracking-wider justify-between">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-destructive/20 border border-destructive/30" /> Period</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-primary/20 border border-primary/30" /> Fertile</div>
            <div className="flex items-center gap-1"><Heart className="w-2.5 h-2.5 text-destructive fill-destructive" /> UP(No-W)</div>
            <div className="flex items-center gap-1"><Heart className="w-2.5 h-2.5 text-secondary-foreground fill-secondary-foreground" /> UP(W)</div>
            <div className="flex items-center gap-1"><ShieldCheck className="w-2.5 h-2.5 text-foreground/70" /> Prot</div>
         </div>
         <div className="flex gap-4 text-[8px] font-semibold text-muted-foreground tracking-wider justify-center border-t border-border/50 pt-1 mt-1">
            <span>Cervix: • Closed / ○ Open</span>
            <span>Firm (thick) / Soft (thin)</span>
         </div>
      </div>
    </div>
  );
}