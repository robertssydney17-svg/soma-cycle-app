import { create } from 'zustand';
import { DailyLog } from './fertilityLogic';
import { format, subDays, addDays } from 'date-fns';

interface AppState {
  logs: Record<string, DailyLog>;
  setLog: (date: string, log: Partial<DailyLog>) => void;
  getLog: (date: string) => DailyLog;
  
  isLogOpen: boolean;
  setIsLogOpen: (isOpen: boolean) => void;
  selectedLogDate: string;
  setSelectedLogDate: (date: string) => void;
  focusedLogSection: 'all' | 'bleeding' | 'temp' | 'mucus' | 'feel' | 'cervix';
  setFocusedLogSection: (section: 'all' | 'bleeding' | 'temp' | 'mucus' | 'feel' | 'cervix') => void;
}

const generateMockLogs = () => {
  const logs: Record<string, DailyLog> = {};
  for(let i=0; i<28; i++) {
    const d = subDays(new Date(), 28 - i);
    const dayStr = format(d, "yyyy-MM-dd");
    logs[dayStr] = {
      date: dayStr,
      temperature: Number((36.2 + (Math.random() * 0.2)).toFixed(2)),
      bleeding: i < 5 ? "medium" : "none",
      cervicalMucus: i > 10 && i < 15 ? "wet" : "dry",
      symptoms: [],
      sex: "none"
    } as DailyLog;
  }
  return logs;
};

export const useAppStore = create<AppState>((set, get) => ({
  logs: generateMockLogs(),
  setLog: (date, logUpdate) => set((state) => {
    const currentLog = state.logs[date] || { 
      date, 
      bleeding: "none", 
      cervicalMucus: null, 
      symptoms: [], 
      sex: "none" 
    };
    return {
      logs: {
        ...state.logs,
        [date]: { ...currentLog, ...logUpdate }
      }
    };
  }),
  getLog: (date) => get().logs[date] || { 
    date, 
    bleeding: "none", 
    cervicalMucus: null, 
    symptoms: [], 
    sex: "none" 
  },
  
  isLogOpen: false,
  setIsLogOpen: (isOpen) => set({ isLogOpen: isOpen, focusedLogSection: isOpen ? get().focusedLogSection : 'all' }),
  selectedLogDate: format(new Date(), "yyyy-MM-dd"),
  setSelectedLogDate: (date) => set({ selectedLogDate: date }),
  focusedLogSection: 'all',
  setFocusedLogSection: (section) => set({ focusedLogSection: section }),
}));