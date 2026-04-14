import { Search } from "lucide-react";
import { eventInfo } from "@/data/vendors";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange }: HeroSectionProps) => {
  return (
    <section className="relative hero-gradient text-primary-foreground overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
      <div className="container relative py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center animate-fade-in">
          <p className="text-sm font-semibold uppercase tracking-widest opacity-90 mb-3">
            {eventInfo.date} · {eventInfo.location}
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-tight">
            {eventInfo.name}
          </h1>
          <p className="mt-4 text-lg opacity-90 max-w-lg mx-auto">
            {eventInfo.tagline}
          </p>

          <div className="mt-8 relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search vendors, products, categories..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-full bg-card text-card-foreground placeholder:text-muted-foreground shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
