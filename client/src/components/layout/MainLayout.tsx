import { Link, useLocation } from "wouter";
import { Home, Calendar as CalendarIcon, LineChart, BookOpen, Plus, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import QuickLogDrawer from "@/components/QuickLogDrawer";
import { useAppStore } from "@/lib/store";
import { format } from "date-fns";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const setIsLogOpen = useAppStore(state => state.setIsLogOpen);
  const setSelectedLogDate = useAppStore(state => state.setSelectedLogDate);

  const navItems = [
    { href: "/", icon: Home, label: "Today" },
    { href: "/calendar", icon: CalendarIcon, label: "Calendar" },
    { href: "#log", icon: Plus, label: "Log", isCenter: true },
    { href: "/charts", icon: LineChart, label: "Charts" },
    { href: "/learn", icon: BookOpen, label: "Learn" },
  ];

  const handleOpenLog = () => {
    setSelectedLogDate(format(new Date(), "yyyy-MM-dd"));
    useAppStore.getState().setFocusedLogSection('all');
    setIsLogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:max-w-md md:mx-auto relative shadow-2xl overflow-hidden md:border-x border-border">
      {/* Top Header with Account Link */}
      <div className="absolute top-4 left-4 z-50">
        <Link href="/account">
          <div className={cn(
            "p-2 rounded-full backdrop-blur-md transition-all shadow-sm",
            location === "/account" 
              ? "bg-primary text-primary-foreground border border-primary/20" 
              : "bg-card/80 text-muted-foreground border border-border/50 hover:bg-card hover:text-foreground"
          )}>
            <UserCircle className="w-6 h-6" />
          </div>
        </Link>
      </div>

      <main className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
        {children}
      </main>
      
      {/* Bottom Nav */}
      <nav className="fixed bottom-0 w-full md:max-w-md bg-card/90 backdrop-blur-xl border-t border-border px-6 py-3 pb-safe z-50 rounded-t-[2rem] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
        <div className="flex justify-between items-center relative">
          {navItems.map((item) => {
            const isActive = location === item.href;
            
            if (item.isCenter) {
              return (
                <button 
                  key="log-btn" 
                  onClick={handleOpenLog}
                  className="bg-primary text-primary-foreground p-4 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] transform -translate-y-8 hover:scale-105 active:scale-95 transition-all duration-200 border-4 border-background"
                >
                  <Plus className="w-7 h-7" strokeWidth={2.5} />
                </button>
              );
            }
            
            return (
              <Link key={item.href} href={item.href} className={cn(
                "flex flex-col items-center gap-1.5 px-2 py-1 transition-all duration-300", 
                isActive ? "text-primary scale-110" : "text-muted-foreground hover:text-primary/70"
              )}>
                <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.5} />
                <span className={cn(
                  "text-[10px] tracking-wide",
                  isActive ? "font-semibold" : "font-medium"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <QuickLogDrawer />
    </div>
  );
}
