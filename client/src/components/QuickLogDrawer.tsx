import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Droplet, Thermometer, Sun, Target, Heart, BedDouble, Pill, Frown, Coffee, Dumbbell, Smile, ShieldCheck, ShieldHalf, Sparkles, Waves, Droplets, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { format, parseISO, subDays, addDays } from "date-fns";
import { CervicalMucus, SexOption } from "@/lib/fertilityLogic";
import { MucusStretchIcon } from "@/components/Icons";

export default function QuickLogDrawer() {
  const open = useAppStore(state => state.isLogOpen);
  const onOpenChange = useAppStore(state => state.setIsLogOpen);
  const selectedLogDate = useAppStore(state => state.selectedLogDate);
  const logs = useAppStore(state => state.logs);
  const setLog = useAppStore(state => state.setLog);
  const focusedSection = useAppStore(state => state.focusedLogSection);

  // Local state is no longer needed since we save immediately, but we can just use the store
  const formData = logs[selectedLogDate] || { 
    date: selectedLogDate, 
    bleeding: "none", 
    cervicalMucus: null, 
    symptoms: [], 
    tags: [],
    mood: [],
    habits: [],
    sex: "none" 
  };

  const handleSave = () => {
    onOpenChange(false);
  };

  const updateField = (field: string, value: any) => {
    setLog(selectedLogDate, { [field]: value });
  };

  const toggleArrayItem = (field: 'symptoms' | 'mood' | 'habits' | 'tags', item: string) => {
    const currentList = formData?.[field] || [];
    if (currentList.includes(item)) {
      updateField(field, currentList.filter((i: string) => i !== item));
    } else {
      updateField(field, [...currentList, item]);
    }
  };

  const toggleSexOption = (option: SexOption) => {
    const currentSex = formData?.sex;
    
    // If it's currently "none" or empty string/undefined, start a new array
    if (!currentSex || currentSex === 'none') {
      updateField('sex', [option]);
      return;
    }
    
    // Ensure we're working with an array
    const sexArray = Array.isArray(currentSex) ? currentSex : [currentSex as SexOption];
    
    let newSexArray;
    if (sexArray.includes(option)) {
      // Remove option
      newSexArray = sexArray.filter(item => item !== option);
    } else {
      // Add option
      newSexArray = [...sexArray, option];
    }
    
    // If array is empty, revert to "none"
    if (newSexArray.length === 0) {
      updateField('sex', 'none');
    } else {
      updateField('sex', newSexArray);
    }
  };

  const isSexOptionSelected = (option: SexOption) => {
    const currentSex = formData?.sex;
    if (!currentSex || currentSex === 'none') return false;
    if (Array.isArray(currentSex)) return currentSex.includes(option);
    return currentSex === option;
  };

  const handlePrevDay = () => {
    const prev = format(subDays(parseISO(selectedLogDate), 1), "yyyy-MM-dd");
    useAppStore.getState().setSelectedLogDate(prev);
  };

  const handleNextDay = () => {
    const next = format(addDays(parseISO(selectedLogDate), 1), "yyyy-MM-dd");
    useAppStore.getState().setSelectedLogDate(next);
  };

  const formattedDate = selectedLogDate ? format(parseISO(selectedLogDate), "MMM d, yyyy") : "";

  const [tempDigits, setTempDigits] = useState<string[]>(['', '', '', '']);

  useEffect(() => {
    if (formData?.temperature) {
      const str = formData.temperature.toFixed(2).replace('.', '');
      setTempDigits([str[0] || '', str[1] || '', str[2] || '', str[3] || '']);
    } else {
      setTempDigits(['', '', '', '']);
    }
  }, [formData?.temperature, selectedLogDate]);

  const handleTempKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !tempDigits[index] && index > 0) {
      const newDigits = [...tempDigits];
      newDigits[index - 1] = '';
      setTempDigits(newDigits);
      document.getElementById(`temp-digit-${index - 1}`)?.focus();
      updateField('temperature', undefined);
    }
  };

  const handleTempDigitChange = (index: number, val: string) => {
    // Handling paste
    if (val.length > 1) {
       const digits = val.replace(/[^\d]/g, '');
       let newD = [...tempDigits];
       let valid = true;
       for(let i=0; i<4 && i<digits.length; i++) {
         const d = digits[i];
         if (i === 0 && d !== '3') valid = false;
         if (i === 1 && !['5', '6', '7', '8', '9'].includes(d)) valid = false;
         if (valid) newD[i] = d;
       }
       setTempDigits(newD);
       if (newD.every(d => d !== '')) {
         updateField('temperature', parseFloat(`${newD[0]}${newD[1]}.${newD[2]}${newD[3]}`));
         document.getElementById('temp-digit-3')?.focus();
       } else {
         const nextEmpty = newD.findIndex(d => d === '');
         if (nextEmpty !== -1) document.getElementById(`temp-digit-${nextEmpty}`)?.focus();
       }
       return;
    }

    const digit = val.replace(/[^\d]/g, '').slice(-1);
    
    // Validation
    if (index === 0 && digit !== '' && digit !== '3') return;
    if (index === 1 && digit !== '' && !['5', '6', '7', '8', '9'].includes(digit)) return;
    
    const newDigits = [...tempDigits];
    newDigits[index] = digit;
    setTempDigits(newDigits);
    
    if (digit !== '') {
      if (index < 3) {
        document.getElementById(`temp-digit-${index + 1}`)?.focus();
      }
    }
    
    const fullStr = newDigits.join('');
    if (fullStr.length === 4) {
      updateField('temperature', parseFloat(`${newDigits[0]}${newDigits[1]}.${newDigits[2]}${newDigits[3]}`));
    } else {
      updateField('temperature', undefined);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[92vh] bg-background border-t border-border rounded-t-[2rem] flex flex-col">
        <DrawerHeader className="text-center pb-0 shrink-0">
          <div className="flex justify-between items-center mb-2 px-2">
            <button 
              onClick={handlePrevDay}
              className="p-2 bg-muted rounded-full hover:bg-muted/80 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <div className="text-center">
              <DrawerTitle className="text-2xl font-serif text-foreground">
                {focusedSection === 'bleeding' ? 'Period' : 
                 focusedSection === 'temp' ? 'Basal Body Temp' : 
                 focusedSection === 'mucus' ? 'Cervical Mucus' : 
                 focusedSection === 'feel' ? 'Vaginal Feel' : 
                 focusedSection === 'cervix' ? 'Cervix' : 'Daily Log'}
              </DrawerTitle>
              <DrawerDescription>Logging for {formattedDate}</DrawerDescription>
            </div>
            <button 
              onClick={handleNextDay}
              className="p-2 bg-muted rounded-full hover:bg-muted/80 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>
          
        </DrawerHeader>
        
        <div className="p-4 space-y-8 overflow-y-auto hide-scrollbar pb-32 flex-1 mt-2">
          
              {/* Period / Bleeding */}
              {(focusedSection === 'all' || focusedSection === 'bleeding') && (
                <section className="space-y-3">
                  {focusedSection === 'all' && (
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Period</h3>
                  )}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Spotting", value: "spotting", icon: () => <Droplet className="w-5 h-5 text-destructive/50 fill-destructive/50" /> },
                      { label: "Light", value: "light", icon: () => <Droplet className="w-5 h-5 text-destructive fill-destructive" /> },
                      { label: "Medium", value: "medium", icon: () => <div className="flex gap-[1px]"><Droplet className="w-5 h-5 text-destructive fill-destructive" /><Droplet className="w-5 h-5 text-destructive fill-destructive" /></div> },
                      { label: "Heavy", value: "heavy", icon: () => <div className="flex gap-[1px]"><Droplet className="w-4 h-4 text-destructive fill-destructive" /><Droplet className="w-4 h-4 text-destructive fill-destructive" /><Droplet className="w-4 h-4 text-destructive fill-destructive" /></div> }
                    ].map((type) => {
                      const isSelected = formData?.bleeding === type.value;
                      return (
                        <button 
                          key={type.label} 
                          onClick={() => updateField('bleeding', isSelected ? 'none' : type.value)}
                          className={`flex flex-col items-center justify-center gap-3 p-3 rounded-3xl border transition-all aspect-square
                            ${isSelected ? 'border-destructive bg-destructive/10 shadow-sm scale-105' : 'border-border/50 hover:border-destructive/50 bg-card'}
                          `}
                        >
                          <div className="flex items-center justify-center h-8 w-full">
                             <type.icon />
                          </div>
                          <span className={`text-[11px] font-bold text-center leading-tight ${isSelected ? 'text-destructive' : 'text-foreground'}`}>{type.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  
                  {focusedSection === 'all' && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {['Cramps', 'Back Pain', 'Breast Tenderness', 'Nausea', 'Headache', 'Bloating', 'Cravings', 'Ovulation Pain'].map(s => {
                        const isSelected = formData?.symptoms?.includes(s);
                        return (
                          <button 
                            key={s} 
                            onClick={() => toggleArrayItem('symptoms', s)}
                            className={`px-3 py-1 rounded-full border text-[10px] font-medium transition-colors
                              ${isSelected ? 'bg-primary/10 border-primary text-primary' : 'border-border bg-card hover:border-primary/50 text-foreground'}
                            `}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Temperature */}
              {(focusedSection === 'all' || focusedSection === 'temp') && (
                <section className="space-y-3">
                  {focusedSection === 'all' && (
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 flex justify-between">
                      <span>Basal Body Temp</span>
                      <span className="text-primary font-normal">Auto-sync active</span>
                    </h3>
                  )}
                  <div className="flex items-center gap-3 bg-card p-4 rounded-3xl shadow-sm border border-border/50">
                    <div className="bg-primary/10 p-3 rounded-full text-primary shrink-0">
                      <Thermometer className="w-6 h-6" />
                    </div>
                    <div className="flex items-end justify-center flex-1 gap-1">
                      <input 
                        id="temp-digit-0"
                        type="text" 
                        inputMode="numeric"
                        value={tempDigits[0]}
                        onChange={(e) => handleTempDigitChange(0, e.target.value)}
                        onKeyDown={(e) => handleTempKeyDown(0, e)}
                        placeholder="3" 
                        className="w-10 text-4xl font-serif bg-transparent border-b-2 border-border/50 text-center outline-none text-foreground focus:border-primary focus:text-primary transition-colors pb-1 placeholder:text-muted-foreground/20"
                        autoFocus={focusedSection === 'temp'}
                      />
                      <input 
                        id="temp-digit-1"
                        type="text" 
                        inputMode="numeric"
                        value={tempDigits[1]}
                        onChange={(e) => handleTempDigitChange(1, e.target.value)}
                        onKeyDown={(e) => handleTempKeyDown(1, e)}
                        placeholder="6" 
                        className="w-10 text-4xl font-serif bg-transparent border-b-2 border-border/50 text-center outline-none text-foreground focus:border-primary focus:text-primary transition-colors pb-1 placeholder:text-muted-foreground/20"
                      />
                      <span className="text-4xl font-serif text-foreground/50 pb-1 -mx-1">.</span>
                      <input 
                        id="temp-digit-2"
                        type="text" 
                        inputMode="numeric"
                        value={tempDigits[2]}
                        onChange={(e) => handleTempDigitChange(2, e.target.value)}
                        onKeyDown={(e) => handleTempKeyDown(2, e)}
                        placeholder="5" 
                        className="w-10 text-4xl font-serif bg-transparent border-b-2 border-border/50 text-center outline-none text-foreground focus:border-primary focus:text-primary transition-colors pb-1 placeholder:text-muted-foreground/20"
                      />
                      <input 
                        id="temp-digit-3"
                        type="text" 
                        inputMode="numeric"
                        value={tempDigits[3]}
                        onChange={(e) => handleTempDigitChange(3, e.target.value)}
                        onKeyDown={(e) => handleTempKeyDown(3, e)}
                        placeholder="0" 
                        className="w-10 text-4xl font-serif bg-transparent border-b-2 border-border/50 text-center outline-none text-foreground focus:border-primary focus:text-primary transition-colors pb-1 placeholder:text-muted-foreground/20"
                      />
                    </div>
                    <span className="text-xl text-muted-foreground font-medium shrink-0">°C</span>
                  </div>
                  
                  {focusedSection === 'all' && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {['Poor Sleep', 'Sick', 'Hungover'].map(tag => {
                        const isSelected = formData?.tags?.includes(tag);
                        const icons: any = { 'Poor Sleep': BedDouble, 'Sick': Pill, 'Hungover': Frown };
                        const Icon = icons[tag];
                        return (
                          <button 
                            key={tag}
                            onClick={() => toggleArrayItem('tags' as any, tag)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-colors
                              ${isSelected ? 'bg-primary/10 border-primary text-primary' : 'border-border bg-card hover:bg-muted text-foreground'}
                            `}
                          >
                            <Icon className="w-3.5 h-3.5" /> {tag}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Cervical Mucus */}
              {(focusedSection === 'all' || focusedSection === 'mucus') && (
                <section className="space-y-3">
                  {focusedSection === 'all' && (
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Cervical Mucus</h3>
                  )}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Dry", value: "dry", icon: () => <Sun className="w-6 h-6 text-muted-foreground" />, color: "bg-muted" },
                      { label: "Creamy", value: "creamy", icon: () => <div className="w-6 h-6 rounded-sm bg-foreground/30 blur-[1px] mx-auto" />, color: "bg-card" },
                      { label: "Wet", value: "wet", icon: () => <Droplet className="w-6 h-6 text-primary/80 fill-primary/80 mx-auto" />, color: "bg-card" },
                      { label: "Egg White", value: "eggwhite", icon: () => <MucusStretchIcon className="w-6 h-6 text-primary" />, color: "bg-card" }
                    ].map((type) => {
                      const isSelected = formData?.cervicalMucus === type.value;
                      return (
                        <button 
                          key={type.label} 
                          onClick={() => updateField('cervicalMucus', isSelected ? null : type.value)}
                          className={`flex flex-col items-center justify-center gap-3 p-4 rounded-3xl border transition-all aspect-square
                            ${isSelected ? 'border-primary bg-primary/10 shadow-sm scale-105' : 'border-border/50 hover:border-primary/50 bg-card'}
                          `}
                        >
                          <div className="flex items-center justify-center h-10 w-full">
                             <type.icon />
                          </div>
                          <span className={`text-xs font-bold text-center leading-tight ${isSelected ? 'text-primary' : 'text-foreground'}`}>{type.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </section>
              )}

              {/* Vaginal Feel / Sensation */}
              {(focusedSection === 'all' || focusedSection === 'feel') && (
                <section className="space-y-3">
                  {focusedSection === 'all' && (
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Vaginal Feel</h3>
                  )}
                  <div className="flex flex-col gap-3">
                    {[
                      { label: 'Dry', value: 'dry', icon: Sun },
                      { label: 'Moist', value: 'moist', icon: Droplets },
                      { label: 'Slippery', value: 'slippery', icon: Waves }
                    ].map((s) => {
                       const isSelected = formData?.sensation === s.value;
                       return (
                          <button 
                            key={s.label} 
                            onClick={() => updateField('sensation', isSelected ? null : s.value)}
                            className={`w-full py-4 rounded-3xl border flex items-center justify-center gap-3 text-lg font-medium transition-all
                              ${isSelected ? 'bg-primary text-primary-foreground border-primary shadow-sm scale-[1.02]' : 'border-border bg-card hover:border-primary/50'}
                            `}
                          >
                            <s.icon className={`w-6 h-6 ${isSelected ? 'text-primary-foreground' : (s.value === 'slippery' ? 'text-primary' : 'text-muted-foreground')}`} />
                            {s.label}
                          </button>
                       )
                    })}
                  </div>
                </section>
              )}

              {/* Cervical Position (Tactile) */}
              {(focusedSection === 'all' || focusedSection === 'cervix') && (
                <section className="space-y-3">
                  {focusedSection === 'all' && (
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">Cervix</h3>
                  )}
                  <div className="space-y-3">
                    <div className="bg-card rounded-3xl border border-border p-5 shadow-sm">
                      <p className="text-xs text-muted-foreground uppercase mb-3 font-semibold tracking-wider">Position</p>
                      <div className="flex gap-2">
                        {['Low', 'Medium', 'High'].map(p => {
                           const val = p.toLowerCase();
                           const isSelected = formData?.cervicalPosition?.height === val;
                           return (
                             <button 
                               key={p} 
                               onClick={() => updateField('cervicalPosition', { ...(formData?.cervicalPosition || {}), height: val })}
                               className={`flex-1 py-3 text-sm rounded-2xl font-medium transition-all ${isSelected ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted hover:bg-primary/20 hover:text-primary'}`}
                             >
                               {p}
                             </button>
                           )
                        })}
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <div className="flex-1 bg-card rounded-3xl border border-border p-5 shadow-sm">
                        <p className="text-xs text-muted-foreground uppercase mb-3 font-semibold tracking-wider">Firmness</p>
                        <div className="flex flex-col gap-2">
                          {['Firm', 'Soft'].map(p => {
                            const val = p.toLowerCase();
                            const isSelected = formData?.cervicalPosition?.softness === val;
                            return (
                              <button 
                                key={p} 
                                onClick={() => updateField('cervicalPosition', { ...(formData?.cervicalPosition || {}), softness: val })}
                                className={`w-full py-3 text-sm rounded-2xl font-medium transition-all ${isSelected ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted hover:bg-primary/20 hover:text-primary'}`}
                              >
                                {p}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      <div className="flex-1 bg-card rounded-3xl border border-border p-5 shadow-sm">
                        <p className="text-xs text-muted-foreground uppercase mb-3 font-semibold tracking-wider">Openness</p>
                        <div className="flex flex-col gap-2">
                          {['Closed', 'Open'].map(p => {
                            const val = p.toLowerCase();
                            const isSelected = formData?.cervicalPosition?.openness === val;
                            return (
                              <button 
                                key={p} 
                                onClick={() => updateField('cervicalPosition', { ...(formData?.cervicalPosition || {}), openness: val })}
                                className={`w-full py-3 text-sm rounded-2xl font-medium transition-all ${isSelected ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted hover:bg-primary/20 hover:text-primary'}`}
                              >
                                {p}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Intimacy & Sex (Only show in 'all' view) */}
              {focusedSection === 'all' && (
                <>
                  <section className="space-y-3 pt-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-secondary-foreground" /> Intimacy & Sex
                    </h3>
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => toggleSexOption('unprotected')}
                          className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-colors gap-1
                             ${isSexOptionSelected('unprotected') ? 'border-destructive bg-destructive/10 text-destructive' : 'border-border bg-card hover:border-destructive/50 text-foreground/60'}
                          `}
                        >
                          <Heart className={`w-5 h-5 mb-1 ${isSexOptionSelected('unprotected') ? 'text-destructive fill-destructive' : 'text-foreground/60'}`} />
                          <span className={`text-sm font-medium ${isSexOptionSelected('unprotected') ? '' : 'text-foreground'}`}>Unprotected</span>
                          <span className="text-[10px] opacity-80">No Withdrawal</span>
                        </button>
                        <button 
                          onClick={() => toggleSexOption('withdrawal')}
                          className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-colors gap-1
                            ${isSexOptionSelected('withdrawal') ? 'border-destructive bg-destructive/10 text-destructive' : 'border-border bg-card hover:border-destructive/50 text-foreground/60'}
                          `}
                        >
                          <Heart className={`w-5 h-5 mb-1 ${isSexOptionSelected('withdrawal') ? 'text-destructive' : 'text-foreground/60'}`} />
                          <span className={`text-sm font-medium ${isSexOptionSelected('withdrawal') ? '' : 'text-foreground'}`}>Unprotected</span>
                          <span className="text-[10px] opacity-80">Withdrawal</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => toggleSexOption('protected')}
                          className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-colors gap-1
                             ${isSexOptionSelected('protected') ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card hover:border-primary/50 text-muted-foreground'}
                          `}
                        >
                          <ShieldCheck className={`w-5 h-5 mb-1 ${isSexOptionSelected('protected') ? 'text-primary' : 'text-foreground/70'}`} />
                          <span className={`text-sm font-medium ${isSexOptionSelected('protected') ? '' : 'text-foreground'}`}>Protected</span>
                          <span className="text-[10px] opacity-0">.</span>
                        </button>
                        <button 
                          onClick={() => toggleSexOption('other')}
                          className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-colors gap-1
                             ${isSexOptionSelected('other') ? 'border-accent bg-accent/10 text-accent' : 'border-border bg-card hover:border-accent/50 text-muted-foreground'}
                          `}
                        >
                          <Sparkles className={`w-5 h-5 mb-1 ${isSexOptionSelected('other') ? 'text-accent' : 'text-foreground/60'}`} />
                          <span className={`text-sm font-medium ${isSexOptionSelected('other') ? '' : 'text-foreground'}`}>Other</span>
                          <span className="text-[10px] opacity-0">.</span>
                        </button>
                      </div>
                    </div>
                  </section>
                  
                  <section className="space-y-4 pt-4 border-t border-border">
                    <div>
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3 mt-2">Testing</h3>
                      <div className="space-y-3">
                        <div className="bg-card rounded-3xl border border-border p-4 shadow-sm">
                          <p className="text-sm font-medium mb-3">Ovulation Test (LH)</p>
                          <div className="flex gap-2">
                            {['Positive', 'Negative'].map(result => {
                               const val = result.toLowerCase();
                               const isSelected = formData?.ovulationTest === val;
                               return (
                                 <button 
                                   key={`opk-${result}`} 
                                   onClick={() => updateField('ovulationTest', isSelected ? null : val)}
                                   className={`flex-1 py-3 text-sm rounded-2xl font-medium transition-all ${isSelected ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted hover:bg-primary/20 hover:text-primary'}`}
                                 >
                                   {result}
                                 </button>
                               )
                            })}
                          </div>
                        </div>

                        <div className="bg-card rounded-3xl border border-border p-4 shadow-sm">
                          <p className="text-sm font-medium mb-3">Pregnancy Test (HCG)</p>
                          <div className="flex gap-2">
                            {['Positive', 'Negative'].map(result => {
                               const val = result.toLowerCase();
                               const isSelected = formData?.pregnancyTest === val;
                               return (
                                 <button 
                                   key={`preg-${result}`} 
                                   onClick={() => updateField('pregnancyTest', isSelected ? null : val)}
                                   className={`flex-1 py-3 text-sm rounded-2xl font-medium transition-all ${isSelected ? 'bg-secondary text-secondary-foreground shadow-md' : 'bg-muted hover:bg-secondary/20 hover:text-secondary-foreground'}`}
                                 >
                                   {result}
                                 </button>
                               )
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4 pt-4 border-t border-border">
                    <div>
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3 mt-2">Mood & Energy</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Happy', 'Anxious', 'Irritable', 'Calm', 'Energetic', 'Fatigued', 'Focused', 'Brain Fog'].map(m => {
                      const isSelected = formData?.mood?.includes(m);
                      return (
                        <button 
                          key={m} 
                          onClick={() => toggleArrayItem('mood', m)}
                          className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors
                            ${isSelected ? 'bg-secondary/20 border-secondary text-secondary-foreground' : 'border-border bg-card hover:border-secondary/50 text-foreground'}
                          `}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-3 mt-6">Habits</h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'Caffeine', icon: Coffee },
                      { id: 'Exercise', icon: Dumbbell },
                      { id: 'Therapy', icon: Smile }
                    ].map(h => {
                      const isSelected = formData?.habits?.includes(h.id);
                      return (
                        <button 
                          key={h.id}
                          onClick={() => toggleArrayItem('habits', h.id)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-colors
                            ${isSelected ? 'bg-accent/10 border-accent text-accent' : 'border-border bg-card hover:border-accent/50 text-foreground'}
                          `}
                        >
                          <h.icon className="w-3.5 h-3.5" /> {h.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          )}

        </div>

        {/* Sticky Save Button */}
        <div className="p-4 bg-background border-t border-border absolute bottom-0 w-full shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
          <Button className="w-full rounded-2xl py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-shadow" onClick={handleSave}>
            Done
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}