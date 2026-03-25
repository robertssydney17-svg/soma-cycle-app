import { Target, Droplet, Waves, Thermometer } from "lucide-react";

export default function Learn() {
  const sections = [
    {
      title: "Cervical Position",
      icon: Target,
      color: "text-[#6B705C]", // Earthy green
      bgColor: "bg-[#6B705C]/10",
      content: "Your cervix changes throughout your cycle. After your period, it tends to feel lower, firmer, and more closed. As you approach ovulation, it rises higher, softens, and opens slightly. Checking at the same time each day can help you notice your unique pattern over time."
    },
    {
      title: "Cervical Mucus",
      icon: Droplet,
      color: "text-[#B5838D]", // Muted rose
      bgColor: "bg-[#B5838D]/10",
      content: "Cervical mucus shifts with your hormones. After your period, you may notice dryness or little mucus. As estrogen rises, it can become creamy, then wetter and more stretchy (like egg whites) around ovulation. These changes can help you understand your fertile window."
    },
    {
      title: "Vaginal Sensation",
      icon: Waves,
      color: "text-[#A5A58D]", // Muted green-brown
      bgColor: "bg-[#A5A58D]/10",
      content: "Vaginal sensation refers to how you feel throughout the day—not what you see. You might notice dryness, slight moisture, or a more slippery, lubricated feeling near ovulation. This is a subtle but powerful sign that becomes clearer with attention."
    },
    {
      title: "Basal Body Temperature",
      icon: Thermometer,
      color: "text-[#D4A373]", // Warm earthy tone
      bgColor: "bg-[#D4A373]/10",
      content: "Your basal body temperature is your body's resting temperature, taken first thing in the morning before getting out of bed. After ovulation, progesterone causes a small but sustained rise in temperature. Tracking this over time helps confirm when ovulation has occurred."
    }
  ];

  return (
    <div className="p-6 pt-10 h-screen overflow-y-auto hide-scrollbar pb-32">
      <h1 className="text-3xl font-serif mb-6 sticky top-0 bg-background/90 backdrop-blur-sm z-10 py-2">
        Body Literacy
      </h1>
      
      <div className="space-y-6">
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <div 
              key={index} 
              className="bg-card rounded-[2rem] p-6 shadow-sm border border-border/50 flex flex-col gap-4"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${section.bgColor} ${section.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-serif text-foreground">{section.title}</h2>
              </div>
              <p className="text-[15px] leading-relaxed text-muted-foreground/90 font-medium">
                {section.content}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}