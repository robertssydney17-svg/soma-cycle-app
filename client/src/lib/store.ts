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