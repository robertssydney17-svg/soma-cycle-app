import { UserCircle, Settings, Download, Trash2, Shield, Heart, Moon } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Account() {
  const logs = useAppStore(state => state.logs);
  const logCount = Object.keys(logs).length;
  const theme = useAppStore(state => state.theme);
  const setTheme = useAppStore(state => state.setTheme);
  const userName = useAppStore(state => state.userName);
  const setUserName = useAppStore(state => state.setUserName);
  const userBirthday = useAppStore(state => state.userBirthday);
  const setUserBirthday = useAppStore(state => state.setUserBirthday);

  const handleExportData = () => {
    if (logCount === 0) {
      alert("No data to export yet.");
      return;
    }

    // Define CSV headers
    const headers = [
      "date", 
      "temperature", 
      "bleeding", 
      "cervicalMucus", 
      "vaginalFeel", 
      "cervixPosition", 
      "sex", 
      "symptoms", 
      "mood", 
      "habits", 
      "notes",
      "ovulationTest",
      "pregnancyTest"
    ];

    // Convert logs object to array and sort by date
    const sortedLogs = Object.values(logs).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Map logs to CSV rows
    const csvRows = sortedLogs.map(log => {
      return [
        log.date || "",
        log.temperature !== undefined ? log.temperature : "",
        log.bleeding !== "none" ? log.bleeding : "",
        log.cervicalMucus || "",
        log.sensation || "",
        log.cervicalPosition ? `${log.cervicalPosition.height},${log.cervicalPosition.softness},${log.cervicalPosition.openness}` : "",
        // Handle sex which can be a string or an array
        log.sex !== "none" ? (Array.isArray(log.sex) ? log.sex.join(", ") : log.sex) : "",
        log.symptoms && log.symptoms.length > 0 ? log.symptoms.join(", ") : "",
        log.mood && log.mood.length > 0 ? log.mood.join(", ") : "",
        log.habits && log.habits.length > 0 ? log.habits.join(", ") : "",
        //@ts-ignore - notes might not be strongly typed but we'll try to export them if they exist
        log.notes || "",
        log.ovulationTest || "",
        log.pregnancyTest || ""
      ].map(val => {
        // Escape quotes and wrap in quotes if there are commas to avoid breaking CSV format
        const strVal = String(val);
        if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
          return `"${strVal.replace(/"/g, '""')}"`;
        }
        return strVal;
      }).join(',');
    });

    // Combine headers and rows
    const csvContent = [headers.join(','), ...csvRows].join('\n');

    // Create Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'cycle-data-export.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 p-6 pt-20 min-h-full">
      <header className="flex flex-col items-center justify-center text-center space-y-3 mb-4">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-4 border-background shadow-lg mb-2 overflow-hidden">
          <UserCircle className="w-12 h-12 text-primary/60" />
        </div>
        <h1 className="text-3xl font-serif text-foreground">{userName ? userName : 'My Account'}</h1>
        <p className="text-muted-foreground text-sm max-w-[250px]">
          Your data is stored securely and persists on this device.
        </p>
      </header>

      <div className="bg-card rounded-3xl p-5 border border-border/60 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Your Name (Optional)</label>
          <input 
            type="text" 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)} 
            placeholder="What should we call you?"
            className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Birthday (Optional)</label>
          <input 
            type="date" 
            value={userBirthday} 
            onChange={(e) => setUserBirthday(e.target.value)} 
            className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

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
          
          <Sheet>
            <SheetTrigger asChild>
              <button className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors text-left">
                <Shield className="w-5 h-5 text-foreground/70" />
                <span className="font-medium text-foreground">Privacy & Security</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[85vh] rounded-t-[2rem] p-0 flex flex-col">
              <div className="mx-auto w-12 h-1.5 bg-muted rounded-full mt-4 mb-2 shrink-0" />
              <SheetHeader className="px-6 pb-4 border-b text-left shrink-0">
                <SheetTitle className="font-serif text-2xl">Privacy Policy</SheetTitle>
                <p className="text-xs text-muted-foreground">Last updated: March 25, 2026</p>
              </SheetHeader>
              <div className="p-6 overflow-y-auto pb-12 space-y-6 text-sm text-foreground/80">
                <p>
                  This app is designed to support personal cycle tracking and body awareness. Your privacy is important.
                </p>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">1. Information We Collect</h4>
                  <p>This app allows you to log personal information such as cycle data, temperature, cervical mucus, symptoms, and related notes.</p>
                  <p>At this time, all data you enter is stored locally on your device using your browser’s local storage. The app does not collect or store your personal data on external servers.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">2. How Your Information Is Used</h4>
                  <p>Your data is used solely to display your logs, charts, and cycle insights within the app.</p>
                  <p>No data is transmitted, shared, or sold to any third parties.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">3. Data Storage and Security</h4>
                  <p>All data is stored locally on your device. This means:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Your data remains private to you</li>
                    <li>If you clear your browser data, your logs may be deleted</li>
                    <li>Data does not transfer between devices</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">4. Third-Party Services</h4>
                  <p>This app does not currently use third-party analytics, tracking tools, or advertising services.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">5. Future Updates</h4>
                  <p>If this app introduces user accounts or cloud-based data storage in the future, this Privacy Policy will be updated to reflect those changes.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">6. Your Control Over Your Data</h4>
                  <p>You have full control over your data. You may delete your data at any time by clearing your browser storage.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">7. Disclaimer</h4>
                  <p>This app is intended for educational and personal awareness purposes only. It is not a medical device and does not provide medical advice, diagnosis, or treatment.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground text-base">8. Contact</h4>
                  <p>If you have any questions about this Privacy Policy, you may contact: <em>[Contact Information]</em></p>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <button 
            onClick={handleExportData}
            className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors text-left"
          >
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