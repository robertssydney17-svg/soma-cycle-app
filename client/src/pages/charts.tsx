import { useState, useRef, useEffect } from "react";
import { Droplet, Wind, Heart, Target, ChevronLeft, ChevronRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceArea } from "recharts";

export default function Charts() {
  // Generate mock data for a 28-day cycle
  const generateCycleData = () => {
    const data = [];
    let baseTemp = 36.30;
    
    for (let day = 1; day <= 28; day++) {
      // Simulate biphasic temperature shift after ovulation (day 15)
      if (day === 15) {
        baseTemp += 0.3; // Temp shift
      }
      
      // Random fluctuation
      let temp = baseTemp + (Math.random() * 0.15 - 0.05);
      
      // Force empty days for the future to show empty chart space
      if (day > 21) {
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

      // Mock signs
      let mucus = null;
      let sensation = null;
      let cervix = null;
      let sex = null;

      if (day >= 1 && day <= 5) {
        // Period
      } else if (day >= 10 && day <= 15) {
        // Fertile window approach
        if (day === 13 || day === 14) mucus = "Wet";
        if (day === 15) mucus = "Egg White";
        sensation = day >= 13 ? "Slippery" : "Moist";
        
        if (day === 14 || day === 15) cervix = "High/Soft/Open";
        if (day % 2 === 0) sex = "Unprotected";
      } else if (day > 15) {
        // Luteal phase
        mucus = "Dry";
        sensation = "Dry";
        cervix = "Low/Firm/Closed";
      }

      data.push({
        cycleDay: day,
        temp: Number(temp.toFixed(2)),
        mucus,
        sensation,
        cervix,
        sex,
      });
    }
    return data;
  };

  const [cycleData, setCycleData] = useState(generateCycleData());

  const getMucusIconColor = (type: string | null) => {
    switch(type) {
      case "Egg White": return "text-primary fill-primary";
      case "Wet": return "text-primary/70";
      case "Creamy": return "text-foreground";
      case "Dry": return "text-muted-foreground";
      default: return "transparent";
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header Info */}
      <header className="p-4 flex justify-between items-start shrink-0">
        <h1 className="text-3xl font-serif">Charts</h1>
        <div className="text-right">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-0.5">Cycle 4</h2>
          <p className="text-xs text-muted-foreground">March 19, 2026 - April 15, 2026</p>
        </div>
      </header>

      {/* Main Chart Area - taking up most space and allowing horizontal scroll for wide view */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden hide-scrollbar relative">
        <div className="min-w-[800px] h-full flex flex-col px-4 pb-20">
          
          {/* Top Signs Trackers Row */}
          <div className="flex h-24 mb-2 shrink-0 pr-10"> {/* pr-10 to account for YAxis width */}
            <div className="w-12 shrink-0 flex flex-col justify-between py-1 text-[10px] text-muted-foreground font-medium uppercase tracking-wider text-right pr-2">
              <span>Mucus</span>
              <span>Sens</span>
              <span>Cervix</span>
              <span>Sex</span>
            </div>
            
            <div className="flex-1 flex">
              {cycleData.map((day) => (
                <div key={day.cycleDay} className="flex-1 flex flex-col items-center justify-between border-r border-border/30 last:border-0 relative group">
                  {/* Period Highlight Background */}
                  {day.cycleDay >= 1 && day.cycleDay <= 5 && (
                    <div className="absolute inset-0 bg-destructive/5 -z-10" />
                  )}
                  {/* Fertile Window Highlight Background */}
                  {day.cycleDay >= 12 && day.cycleDay <= 16 && (
                    <div className="absolute inset-0 bg-primary/5 -z-10" />
                  )}

                  {/* Signs Icons */}
                  <div className="h-5 flex items-center justify-center">
                    {day.mucus && <Target className={`w-3.5 h-3.5 ${getMucusIconColor(day.mucus)}`} />}
                  </div>
                  <div className="h-5 flex items-center justify-center">
                    {day.sensation && <Wind className={`w-3.5 h-3.5 ${day.sensation === 'Slippery' ? 'text-primary' : 'text-muted-foreground'}`} />}
                  </div>
                  <div className="h-5 flex items-center justify-center">
                    {day.cervix && <div className="w-2 h-2 rounded-full bg-accent" />}
                  </div>
                  <div className="h-5 flex items-center justify-center">
                    {day.sex && <Heart className={`w-3 h-3 ${day.sex === 'Unprotected' ? 'text-secondary-foreground fill-secondary-foreground' : 'text-muted-foreground'}`} />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Graph Area */}
          <div className="flex-1 min-h-[300px] w-full mt-2 relative">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cycleData} margin={{ top: 10, right: 0, left: 12, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                
                {/* Luteal Line (Coverline) - typically drawn after ovulation */}
                <ReferenceArea y1={36.45} y2={36.46} fill="var(--color-primary)" fillOpacity={0.3} />

                {/* Period Area Highlight */}
                <ReferenceArea x1={1} x2={5} fill="var(--color-destructive)" fillOpacity={0.05} />
                
                {/* Fertile Window Area Highlight */}
                <ReferenceArea x1={12} x2={16} fill="var(--color-primary)" fillOpacity={0.05} />
                
                {/* Ovulation Line */}
                <ReferenceArea x1={15} x2={15.1} fill="var(--color-primary)" fillOpacity={0.5} />

                <XAxis 
                  dataKey="cycleDay" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
                  tickMargin={10}
                />
                
                <YAxis 
                  domain={['dataMin - 0.2', 'dataMax + 0.2']}
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
                  tickFormatter={(val) => val.toFixed(1)}
                  width={40}
                />
                
                <Line 
                  type="monotone" 
                  dataKey="temp" 
                  stroke="var(--color-foreground)" 
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'var(--color-background)', stroke: 'var(--color-foreground)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: 'var(--color-primary)', stroke: 'var(--color-background)' }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
            
            {/* Axis Labels */}
            <div className="absolute bottom-2 left-0 right-10 text-center text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              Cycle Day
            </div>
            <div className="absolute top-1/2 right-0 translate-x-1/2 -rotate-90 text-[10px] text-muted-foreground uppercase tracking-widest font-semibold origin-center">
              Temp (°C)
            </div>
          </div>

        </div>
      </div>
      
      {/* Chart Legend / Controls fixed at bottom above nav */}
      <div className="fixed bottom-[80px] left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border p-3 flex justify-between items-center px-6">
         <div className="flex gap-4 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-destructive/20 border border-destructive/30" /> Period</span>
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-primary/20 border border-primary/30" /> Fertile</span>
         </div>
         <div className="flex gap-2">
            <button className="p-1.5 rounded-full bg-muted text-foreground hover:bg-primary/20"><ChevronLeft className="w-4 h-4"/></button>
            <button className="p-1.5 rounded-full bg-muted text-foreground hover:bg-primary/20"><ChevronRight className="w-4 h-4"/></button>
         </div>
      </div>
    </div>
  );
}