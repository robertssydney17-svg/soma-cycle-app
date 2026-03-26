import { UserCircle, Settings, Download, Trash2, Shield, Heart, Moon } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Switch } from "@/components/ui/switch";

export default function Account() {
  const logs = useAppStore(state => state.logs);
  const logCount = Object.keys(logs).length;
  const theme = useAppStore(state => state.theme);
  const setTheme = useAppStore(state => state.setTheme);

  return (
    <div className="flex flex-col gap-6 p-6 pt-20 min-h-full">
      <header className="flex flex-col items-center justify-center text-center space-y-3 mb-4">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-4 border-background shadow-lg mb-2">
          <UserCircle className="w-12 h-12 text-primary/60" />
        </div>
        <h1 className="text-3xl font-serif text-foreground">My Account</h1>
        <p className="text-muted-foreground text-sm max-w-[250px]">
          Your data is stored securely and persists on this device.
        </p>
      </header>

      <div className="bg-card rounded-3xl p-5 border border-border/60 shadow-sm flex items-center gap-4">
        <div className="bg-primary/10 p-3 rounded-2xl text-primary">
          <Heart className="w-6 h-6 fill-primary/20" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Your Logs</h3>
          <p className="text-2xl font-serif text-foreground">{logCount} <span className="text-sm font-sans text-muted-foreground">days recorded</span></p>
        </div>
      </div>

      <section className="space-y-3 mt-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-2 mb-3">Settings & Data</h3>
        
        <div className="bg-card rounded-3xl border border-border/60 shadow-sm overflow-hidden divide-y divide-border/50">
          <div className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4">
              <Moon className="w-5 h-5 text-foreground/70" />
              <span className="font-medium text-foreground">
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </div>
            <Switch 
              checked={theme === 'dark'} 
              onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
            />
          </div>
          
          <button className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors text-left">
            <Shield className="w-5 h-5 text-foreground/70" />
            <span className="font-medium text-foreground">Privacy & Security</span>
          </button>

          <button className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors text-left">
            <Download className="w-5 h-5 text-foreground/70" />
            <span className="font-medium text-foreground">Export My Data</span>
          </button>
        </div>
      </section>

      <section className="mt-8 mb-10">
        <button 
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-destructive/20 text-destructive bg-destructive/5 hover:bg-destructive/10 transition-colors font-medium"
        >
          <Trash2 className="w-5 h-5" />
          Delete All Data
        </button>
      </section>
    </div>
  );
}