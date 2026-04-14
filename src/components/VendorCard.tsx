import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categories, type Vendor } from "@/data/vendors";

interface VendorCardProps {
  vendor: Vendor;
}

const VendorCard = ({ vendor }: VendorCardProps) => {
  const category = categories.find((c) => c.value === vendor.category);

  return (
    <Link
      to={`/vendor/${vendor.slug}`}
      className="group block rounded-xl bg-card overflow-hidden vendor-card-shadow hover:vendor-card-shadow-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={vendor.banner}
          alt={vendor.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {vendor.featured && (
          <Badge className="absolute top-3 right-3 border-0 bg-primary text-white text-xs font-semibold">
            Featured
          </Badge>
        )}
        <div className="absolute -bottom-6 left-4">
          <img
            src={vendor.logo}
            alt={`${vendor.name} logo`}
            className="w-14 h-14 rounded-xl object-cover border-[3px] border-card shadow-md"
          />
        </div>
      </div>

      <div className="pt-9 pb-5 px-5">
        <h3 className="font-display text-lg font-bold text-card-foreground group-hover:text-[hsl(24,95%,53%)] transition-colors">
          {vendor.name}
        </h3>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
          {vendor.tagline}
        </p>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-medium text-[hsl(24,95%,40%)] bg-[hsl(24,95%,53%)]/15 px-2.5 py-1 rounded-full">
            {category?.emoji} {category?.label}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            <span className="truncate max-w-[120px]">{vendor.location.address}</span>
          </span>
        </div>
      </div>
    </Link>
  );
};

export default VendorCard;
