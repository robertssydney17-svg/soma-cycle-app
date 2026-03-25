export default function Learn() {
  return (
    <div className="p-6 pt-10">
      <h1 className="text-3xl font-serif mb-6">Body Literacy</h1>
      
      <div className="space-y-4">
        <div className="bg-card rounded-3xl p-5 shadow-sm border border-border">
          <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2 block">Featured</span>
          <h2 className="text-xl font-serif mb-2">Understanding the Follicular Phase</h2>
          <p className="text-sm text-muted-foreground line-clamp-2">The follicular phase begins on the first day of your period and ends with ovulation...</p>
        </div>

        <div className="bg-accent/20 rounded-3xl p-5 border border-accent/30">
          <span className="text-xs font-bold text-secondary-foreground/60 uppercase tracking-widest mb-2 block">Quick Read</span>
          <h2 className="text-xl font-serif mb-2">How to Check Cervical Position</h2>
          <p className="text-sm text-muted-foreground line-clamp-2">Your cervix changes position, firmness, and openness throughout your cycle...</p>
        </div>
      </div>
    </div>
  );
}