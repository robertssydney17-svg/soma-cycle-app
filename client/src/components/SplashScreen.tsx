import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Hide splash screen after 1.5 seconds to feel fast but deliberate
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${!isVisible ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center justify-center animate-in zoom-in duration-700">
        <img src="/icon-512.png" alt="Soma Cycles Logo" className="w-24 h-24 mb-4 rounded-[1.5rem] shadow-sm drop-shadow-md" />
        <h1 className="text-3xl font-serif text-foreground mt-2">Soma Cycles</h1>
      </div>
    </div>
  );
}