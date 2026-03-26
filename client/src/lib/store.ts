import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DailyLog } from './fertilityLogic';
import { format, subDays, addDays } from 'date-fns';

interface AppState {
  logs: Record<string, DailyLog>;
  setLog: (date: string, log: Partial<DailyLog>) => void;
  getLog: (date: string) => DailyLog;
  
  userName: string;
  setUserName: (name: string) => void;
  userBirthday: string;
  setUserBirthday: (date: string) => void;

  isLogOpen: boolean;
  setIsLogOpen: (isOpen: boolean) => void;
  selectedLogDate: string;
  setSelectedLogDate: (date: string) => void;
  focusedLogSection: 'all' | 'bleeding' | 'temp' | 'mucus' | 'feel' | 'cervix';
  setFocusedLogSection: (section: 'all' | 'bleeding' | 'temp' | 'mucus' | 'feel' | 'cervix') => void;

  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      logs: {},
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
      
      userName: '',
      setUserName: (name) => set({ userName: name }),
      userBirthday: '',
      setUserBirthday: (date) => set({ userBirthday: date }),

      isLogOpen: false,
      setIsLogOpen: (isOpen) => set({ isLogOpen: isOpen, focusedLogSection: isOpen ? get().focusedLogSection : 'all' }),
      selectedLogDate: format(new Date(), "yyyy-MM-dd"),
      setSelectedLogDate: (date) => set({ selectedLogDate: date }),
      focusedLogSection: 'all',
      setFocusedLogSection: (section) => set({ focusedLogSection: section }),
      
      theme: 'light',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'soma-cycle-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
      partialize: (state) => ({ logs: state.logs, theme: state.theme, userName: state.userName, userBirthday: state.userBirthday }), // Only persist logs, theme, name, birthday
    }
  )
);