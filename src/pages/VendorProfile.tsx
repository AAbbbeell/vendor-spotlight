import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Phone, Mail, Globe, MapPin, ExternalLink, MessageCircle, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SiteFooter from "@/components/SiteFooter";
import { categories, type Vendor } from "@/data/vendors";
import { Helmet } from "react-helmet-async";
import { fetchVendorBySlug } from "@/lib/vendor-store";
import { toast } from "sonner";

const SocialIcon = ({ platform }: { platform: string }) => {
  const icons: Record<string, string> = {
    instagram: "https://cdn.simpleicons.org/instagram/E4405F",
    facebook: "https://cdn.simpleicons.org/facebook/1877F2",
    twitter: "https://cdn.simpleicons.org/x/000000",
    tiktok: "https://cdn.simpleicons.org/tiktok/000000",
  };
  return <img src={icons[platform]} alt={platform} className="w-5 h-5" />;
};

const VendorProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const [vendor, setVendor] = useState<Vendor | null | undefined>(undefined);

  useEffect(() => {
    let active = true;

    const loadVendor = async () => {
      if (!slug) {
        if (active) {
          setVendor(null);
        }
        return;
      }

      const data = await fetchVendorBySlug(slug);
      if (active) {
        setVendor(data);
      }
    };

    void loadVendor();

    return () => {
      active = false;
    };
  }, [slug]);

  if (vendor === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-foreground">Loading vendor...</h1>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-foreground">Vendor Not Found</h1>
          <Link to="/" className="text-primary mt-4 inline-block hover:underline">
            ← Back to Event
          </Link>
        </div>
      </div>
    );
  }

  const category = categories.find((c) => c.value === vendor.category);
  const mapsUrl = `https://www.google.com/maps?q=${vendor.location.lat},${vendor.location.lng}`;
  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${vendor.location.lat},${vendor.location.lng}&zoom=15`;
  const whatsappUrl = `https://wa.me/${vendor.whatsapp.replace(/\+/g, "")}`;
  const shareText = `Check out ${vendor.name} at NAUS ONDO Food Drive!`;
  const pageUrl = `https://naus-food-drive.abconnecttech.com/vendor/${vendor.slug}`;

  return (
    <>
      <Helmet>
        <title>{vendor.name} | NAUS ONDO Food Drive</title>
        <meta name="description" content={`${vendor.tagline} — ${vendor.description.slice(0, 120)}`} />
        <meta property="og:title" content={`${vendor.name} — NAUS ONDO Food Drive`} />
        <meta property="og:description" content={vendor.tagline} />
        <meta property="og:image" content={vendor.banner} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Banner */}
        <div className="relative h-56 md:h-72">
          <img src={vendor.banner} alt={vendor.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <Link
            to="/"
            className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        {/* Profile header */}
        <div className="container -mt-12 relative z-10">
          <div className="flex flex-col md:flex-row gap-5 items-start">
            <img
              src={vendor.logo}
              alt={vendor.name}
              className="w-24 h-24 rounded-2xl object-cover border-4 border-card shadow-lg"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white">
                  {vendor.name}
                </h1>
                {vendor.featured && (
                  <Badge className="bg-primary text-primary-foreground border-0"> Featured</Badge>
                )}
              </div>
              <p className="text-lg text-muted-foreground mt-1">{vendor.tagline}</p>
              <span className="inline-block mt-2 text-sm font-medium text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                {category?.emoji} {category?.label}
              </span>
            </div>
          </div>
        </div>

        <div className="container py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-10">
            {/* About */}
            <section>
              <h2 className="font-display text-xl font-bold text-foreground mb-3">About</h2>
              <p className="text-muted-foreground leading-relaxed">{vendor.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {vendor.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </section>

            {/* Gallery */}
            {vendor.gallery.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-bold text-foreground mb-3">Gallery</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {vendor.gallery.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`${vendor.name} gallery ${i + 1}`}
                      className="rounded-xl w-full h-40 object-cover hover:opacity-90 transition cursor-pointer"
                      loading="lazy"
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Map */}
            <section>
              <h2 className="font-display text-xl font-bold text-foreground mb-3">Location</h2>
              <div className="rounded-xl overflow-hidden border border-border">
                <iframe
                  title="Vendor location"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  loading="lazy"
                  src={embedUrl}
                  allowFullScreen
                />
              </div>
              <div className="flex items-center gap-2 mt-3">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{vendor.location.address}</span>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-sm font-medium text-primary hover:underline flex items-center gap-1"
                >
                  Open in Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Contact */}
            <div className="bg-card rounded-2xl p-6 vendor-card-shadow space-y-4">
              <h3 className="font-display text-lg font-bold text-card-foreground">Get in Touch</h3>

              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-[hsl(142,70%,40%)] hover:bg-[hsl(142,70%,35%)] text-primary-foreground gap-2 mb-2">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </Button>
              </a>

              <a href={`tel:${vendor.phone}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition">
                <Phone className="w-4 h-4" /> {vendor.phone}
              </a>
              <a href={`mailto:${vendor.email}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition">
                <Mail className="w-4 h-4" /> {vendor.email}
              </a>
              {vendor.website && (
                <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition">
                  <Globe className="w-4 h-4" /> {vendor.website.replace("https://", "")}
                </a>
              )}
            </div>

            {/* Social */}
            {Object.keys(vendor.social).length > 0 && (
              <div className="bg-card rounded-2xl p-6 vendor-card-shadow">
                <h3 className="font-display text-lg font-bold text-card-foreground mb-4">Follow Us</h3>
                <div className="flex gap-3">
                  {Object.entries(vendor.social).map(([platform, handle]) => (
                    <a
                      key={platform}
                      href={`https://${platform}.com/${handle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary hover:bg-muted transition"
                      title={`@${handle}`}
                    >
                      <SocialIcon platform={platform} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Share */}
            <div className="bg-card rounded-2xl p-6 vendor-card-shadow">
              <h3 className="font-display text-lg font-bold text-card-foreground mb-4">Share</h3>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(pageUrl);
                    toast.success("Link copied to clipboard!");
                  }}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </Button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + pageUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="w-full gap-2">
                    <MessageCircle className="w-4 h-4" /> Share on WhatsApp
                  </Button>
                </a>
              </div>
            </div>
          </aside>
        </div>

        <SiteFooter />
      </div>
    </>
  );
};

export default VendorProfile;
