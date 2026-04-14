import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { type Vendor } from "@/data/vendors";

interface FeaturedVendorsProps {
  vendors: Vendor[];
}

const FeaturedVendors = ({ vendors }: FeaturedVendorsProps) => {
  const featured = vendors.filter((v) => v.featured);
  if (featured.length === 0) return null;

  return (
    <section className="container py-12">
      <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-8">
        ⭐ Featured Vendors
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {featured.map((vendor, i) => (
          <Link
            key={vendor.id}
            to={`/vendor/${vendor.slug}`}
            className="group relative rounded-2xl overflow-hidden h-64 animate-slide-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <img
              src={vendor.banner}
              alt={vendor.name}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="font-display text-xl font-bold text-primary-foreground">
                {vendor.name}
              </h3>
              <p className="text-sm text-primary-foreground/80 mt-1">
                {vendor.tagline}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-3 group-hover:gap-2 transition-all">
                Visit Profile <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FeaturedVendors;
