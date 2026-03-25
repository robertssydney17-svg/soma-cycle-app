import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Droplet, Thermometer, Wind, Target, Heart, BedDouble, Pill, Frown, Coffee, Cigarette, Activity, Smile, Dumbbell, AlignCenterVertical, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function QuickLogDrawer({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const [activeTab, setActiveTab] = useState<'core' | 'optional'>('core');

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[90vh] bg-background border-t border-border rounded-t-[2rem] flex flex-col">
        <DrawerHeader className="text-center pb-0 shrink-0">
          <DrawerTitle className="text-2xl font-serif text-foreground">Quick Log</DrawerTitle>
          <DrawerDescription>Track your signs in under 10 seconds.</DrawerDescription>
          
          <div className="flex bg-muted p-1 rounded-full mt-4 max-w-xs mx-auto">
            <button 
              className={`flex-1 text-xs font-medium py-2 rounded-full transition-all ${activeTab === 'core' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground'}`}
              onClick={() => setActiveTab('core')}
            >
              Core Signs
            </button>
            <button 
              className={`flex-1 text-xs font-medium py-2 rounded-full transition-all ${activeTab === 'optional' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground'}`}
              onClick={() => setActiveTab('optional')}
            >
              More Details
            </button>
          </div>
        </DrawerHeader>
        
        <div className="p-4 space-y-8 overflow-y-auto hide-scrollbar pb-24 flex-1 mt-4">
          
          {activeTab === 'core' ? (
            <>
              {/* Temperature */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 flex justify-between">
                  <span>Basal Body Temp</span>
                  <span className="text-primary font-normal">Auto-sync active</span>
                </h3>
                <div className="flex items-center gap-3 bg-card p-4 rounded-3xl shadow-sm border border-border/50">
                  <div className="bg-primary/10 p-3 rounded-full text-primary">
                    <Thermometer className="w-6 h-6" />
                  </div>
                  <input 
                    type="number" 
                    placeholder="97.8" 
                    step="0.1"
                    className="text-4xl font-serif bg-transparent border-none outline-none w-32 text-foreground placeholder:text-muted-foreground/30 focus:ring-0"
                  />
                  <span className="text-xl text-muted-foreground font-medium">°F</span>
                </div>
              </section>

              {/* Cervical Mucus */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Cervical Mucus</h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Dry", icon: Wind, color: "bg-muted text-muted-foreground" },
                    { label: "Creamy", icon: Droplet, color: "bg-accent/50 text-foreground" },
                    { label: "Wet", icon: Droplet, color: "bg-primary/20 text-primary" },
                    { label: "Egg White", icon: Target, color: "bg-primary text-primary-foreground" }
                  ].map((type) => (
                    <button key={type.label} className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-border/50 hover:border-primary/50 transition-colors bg-card aspect-square">
                      <div className={`p-2 rounded-full ${type.color}`}>
                        <type.icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-medium text-center leading-tight">{type.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Sensation */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Sensation</h3>
                <div className="flex gap-2">
                  {['Dry', 'Moist', 'Slippery'].map((s) => (
                    <button key={s} className="flex-1 py-3 rounded-2xl border border-border bg-card text-sm font-medium hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
                      {s}
                    </button>
                  ))}
                </div>
              </section>

              {/* Cervical Position (Tactile) */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Cervix</h3>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="flex-1 bg-card rounded-2xl border border-border p-3">
                      <p className="text-[10px] text-muted-foreground uppercase mb-2 font-semibold">Position</p>
                      <div className="flex gap-1">
                        {['Low', 'Med', 'High'].map(p => <button key={p} className="flex-1 py-1 text-xs bg-muted rounded-lg hover:bg-primary/20 hover:text-primary font-medium">{p}</button>)}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-card rounded-2xl border border-border p-3">
                      <p className="text-[10px] text-muted-foreground uppercase mb-2 font-semibold">Firmness</p>
                      <div className="flex gap-1">
                        {['Firm', 'Soft'].map(p => <button key={p} className="flex-1 py-1 text-xs bg-muted rounded-lg hover:bg-primary/20 hover:text-primary font-medium">{p}</button>)}
                      </div>
                    </div>
                    <div className="flex-1 bg-card rounded-2xl border border-border p-3">
                      <p className="text-[10px] text-muted-foreground uppercase mb-2 font-semibold">Openness</p>
                      <div className="flex gap-1">
                        {['Closed', 'Open'].map(p => <button key={p} className="flex-1 py-1 text-xs bg-muted rounded-lg hover:bg-primary/20 hover:text-primary font-medium">{p}</button>)}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Sex & Tags */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Sex & Exclusions</h3>
                <div className="flex flex-wrap gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-secondary hover:text-secondary-foreground transition-colors">
                    <Heart className="w-3.5 h-3.5" /> Sex (Prot)
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-secondary hover:text-secondary-foreground transition-colors">
                    <ShieldAlert className="w-3.5 h-3.5" /> Sex (Unprot)
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-muted transition-colors">
                    <BedDouble className="w-3.5 h-3.5" /> Poor Sleep
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-muted transition-colors">
                    <Pill className="w-3.5 h-3.5" /> Sick
                  </button>
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Optional Trackers (Symptoms, Emotions, Habits) */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3">Symptoms</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Cramps', 'Back Pain', 'Breast Tenderness', 'Nausea', 'Headache', 'Bloating', 'Cravings', 'Ovulation Pain'].map(s => (
                      <button key={s} className="px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:border-primary/50 transition-colors">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3 mt-6">Mood & Energy</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Happy', 'Anxious', 'Irritable', 'Calm', 'Energetic', 'Fatigued', 'Focused', 'Brain Fog'].map(s => (
                      <button key={s} className="px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:border-primary/50 transition-colors">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3 mt-6">Habits</h3>
                  <div className="flex flex-wrap gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-muted transition-colors">
                      <Coffee className="w-3.5 h-3.5" /> Caffeine
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-muted transition-colors">
                      <Dumbbell className="w-3.5 h-3.5" /> Exercise
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-xs font-medium hover:bg-muted transition-colors">
                      <Smile className="w-3.5 h-3.5" /> Therapy
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

        </div>

        {/* Sticky Save Button */}
        <div className="p-4 bg-background border-t border-border absolute bottom-0 w-full shrink-0">
          <Button className="w-full rounded-2xl py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-shadow" onClick={() => onOpenChange(false)}>
            Save Entry
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}