export default function Calendar() {
  return (
    <div className="p-6 pt-10">
      <h1 className="text-3xl font-serif mb-6">Calendar</h1>
      <div className="bg-card rounded-3xl p-4 shadow-sm border border-border">
        {/* Placeholder for real calendar */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-muted-foreground mb-4">
          <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 31 }).map((_, i) => (
            <div key={i} className="aspect-square flex items-center justify-center rounded-full text-sm hover:bg-muted cursor-pointer transition-colors">
              {i + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}