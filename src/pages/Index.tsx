import { useEffect, useMemo, useState } from "react";
import HeroSection from "@/components/HeroSection";
import CategoryFilter from "@/components/CategoryFilter";
import FeaturedVendors from "@/components/FeaturedVendors";
import VendorCard from "@/components/VendorCard";
import { type Vendor, type VendorCategory, eventInfo } from "@/data/vendors";
import { Helmet } from "react-helmet-async";
import { fetchVendors } from "@/lib/vendor-store";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<VendorCategory | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loadingVendors, setLoadingVendors] = useState(true);

  useEffect(() => {
    let active = true;

    const loadVendors = async () => {
      try {
        const data = await fetchVendors();
        if (active) {
          setVendors(data);
        }
      } finally {
        if (active) {
          setLoadingVendors(false);
        }
      }
    };

    void loadVendors();

    return () => {
      active = false;
    };
  }, []);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchesCategory = !selectedCategory || v.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q)) ||
        v.category.includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory, vendors]);

  return (
    <>
      <Helmet>
        <title>{eventInfo.name} — Discover Amazing Local Vendors</title>
        <meta name="description" content={eventInfo.description.slice(0, 155)} />
        <meta property="og:title" content={eventInfo.name} />
        <meta property="og:description" content={eventInfo.tagline} />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <HeroSection searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <FeaturedVendors vendors={vendors} />

        <section className="container py-12">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-6">
            All Vendors
          </h2>
          <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />

          {loadingVendors ? (
            <p className="text-center text-muted-foreground mt-12 text-lg">Loading vendors...</p>
          ) : filteredVendors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
              {filteredVendors.map((vendor, i) => (
                <div key={vendor.id} className="animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <VendorCard vendor={vendor} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground mt-12 text-lg">
              No vendors found. Try a different search or category.
            </p>
          )}
        </section>

        <footer className="border-t border-border py-8 mt-8">
          <div className="container text-center text-sm text-muted-foreground">
            <p className="font-display font-bold text-foreground">{eventInfo.name}</p>
            <p className="mt-1">{eventInfo.date} · {eventInfo.location}</p>
            <p className="mt-1">{eventInfo.description.slice(0, 100)}...</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Index;
