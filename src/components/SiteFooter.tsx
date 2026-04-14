import { Link } from "react-router-dom";
import { Heart, MapPin } from "lucide-react";
import { eventInfo } from "@/data/vendors";

const SiteFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 border-t border-[hsl(24,95%,53%)]/25 bg-gradient-to-r from-card via-card to-[hsl(24,95%,53%)]/5">
      <div className="container py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-extrabold text-foreground">{eventInfo.name}</p>
            <p className="mt-2 text-sm text-muted-foreground">{eventInfo.tagline}</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[hsl(24,95%,53%)]/15 px-3 py-1 text-xs font-semibold text-[hsl(24,95%,40%)]">
              <MapPin className="h-3.5 w-3.5" />
              {eventInfo.location}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-foreground">Quick Links</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-[hsl(24,95%,53%)] transition-colors">Home</Link>
              <Link to="/admin" className="hover:text-[hsl(24,95%,53%)] transition-colors">Admin</Link>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-foreground">About</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {eventInfo.description.slice(0, 140)}...
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {year} {eventInfo.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
