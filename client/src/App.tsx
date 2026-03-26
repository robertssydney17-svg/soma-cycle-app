import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/MainLayout";
import Today from "@/pages/today";
import Calendar from "@/pages/calendar";
import Charts from "@/pages/charts";
import Learn from "@/pages/learn";
import Account from "@/pages/account";
import { useEffect } from "react";
import { useAppStore } from "./lib/store";
import { SplashScreen } from "@/components/SplashScreen";

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Today} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/charts" component={Charts} />
        <Route path="/learn" component={Learn} />
        <Route path="/account" component={Account} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  const theme = useAppStore(state => state.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SplashScreen />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
