import { Droplet, Info, Thermometer, Droplets, Target } from "lucide-react";

export default function Today() {
  return (
    <div className="flex flex-col gap-6 p-6 pt-10 min-h-full">
      {/* Header Info */}
      <header className="flex flex-col items-center justify-center text-center space-y-1 mb-2">
        <h2 className="text-sm font-semibold text-primary uppercase tracking-[0.2em]">Follicular Phase</h2>
        <h1 className="text-5xl font-serif font-light text-foreground tracking-tight">Day 12</h1>
        <p className="text-muted-foreground font-medium mt-1">Wed, Oct 25</p>
      </header>

      {/* Mini Weekly Strip */}
      <div className="flex justify-between items-center bg-card/50 backdrop-blur-sm p-3 rounded-3xl border border-border shadow-sm">
        {[9, 10, 11, 12, 13, 14, 15].map((day, i) => {
          const isToday = day === 12;
          const isFertile = day >= 13 && day <= 15;
          return (
            <div 
              key={day} 
              className={`flex flex-col items-center justify-center w-10 h-12 rounded-2xl transition-all ${
                isToday ? 'bg-primary text-primary-foreground shadow-md scale-110 font-bold' : 
                isFertile ? 'bg-accent/30 text-foreground' : 'text-muted-foreground'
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
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-accent/20 p-3 rounded-full text-foreground mb-1">
            <Droplet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Mucus</h3>
            <p className="text-lg font-serif">Creamy</p>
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
          <p className="text-sm font-serif leading-tight">Low<br/>Firm<br/>Closed</p>
        </div>
      </section>

      {/* Status Bar */}
      <div className="bg-primary text-primary-foreground p-4 rounded-3xl shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Info className="w-6 h-6 opacity-80" />
          <div>
            <p className="font-serif text-lg leading-tight">Approaching Fertile Window</p>
          </div>
        </div>
      </div>

      {/* Cycle Insights snippet */}
      <section className="bg-accent/20 rounded-3xl p-5 border border-accent/30">
        <h3 className="font-serif text-lg mb-2 text-foreground flex items-center gap-2">
          Cycle Insights
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your estimated fertile phase begins tomorrow. Cervical mucus is transitioning from creamy to wet, indicating rising estrogen levels.
        </p>
      </section>
    </div>
  );
}