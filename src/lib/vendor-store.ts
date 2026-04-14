import { vendors as seedVendors, type Vendor } from "@/data/vendors";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

const normalizeVendor = (vendor: Partial<Vendor> & { id: string }): Vendor => ({
  id: vendor.id,
  slug: vendor.slug ?? vendor.id,
  name: vendor.name ?? "Untitled Vendor",
  tagline: vendor.tagline ?? "",
  description: vendor.description ?? "",
  category: vendor.category ?? "services",
  featured: Boolean(vendor.featured),
  banner: vendor.banner ?? "",
  logo: vendor.logo ?? "",
  gallery: Array.isArray(vendor.gallery) ? vendor.gallery : [],
  videos: Array.isArray(vendor.videos) ? vendor.videos : [],
  phone: vendor.phone ?? "",
  whatsapp: vendor.whatsapp ?? vendor.phone ?? "",
  email: vendor.email ?? "",
  website: vendor.website,
  social: {
    instagram: vendor.social?.instagram,
    facebook: vendor.social?.facebook,
    twitter: vendor.social?.twitter,
    tiktok: vendor.social?.tiktok,
  },
  location: {
    address: vendor.location?.address ?? "",
    lat: Number(vendor.location?.lat ?? 0),
    lng: Number(vendor.location?.lng ?? 0),
  },
  tags: Array.isArray(vendor.tags) ? vendor.tags : [],
});

const orderVendors = (items: Vendor[]) =>
  [...items].sort((left, right) => {
    if (left.featured !== right.featured) {
      return left.featured ? -1 : 1;
    }
    return left.name.localeCompare(right.name);
  });

export async function fetchVendors(): Promise<Vendor[]> {
  if (!hasSupabaseConfig || !supabase) {
    return orderVendors(seedVendors);
  }

  const { data, error } = await supabase.from("vendors").select("*");

  if (error) {
    console.error("Failed to fetch vendors from Supabase:", error.message);
    return orderVendors(seedVendors);
  }

  return orderVendors((data ?? []).map((vendor) => normalizeVendor(vendor as Partial<Vendor> & { id: string })));
}

export async function fetchVendorBySlug(slug: string): Promise<Vendor | null> {
  if (!hasSupabaseConfig || !supabase) {
    return seedVendors.find((vendor) => vendor.slug === slug) ?? null;
  }

  const { data, error } = await supabase.from("vendors").select("*").eq("slug", slug).maybeSingle();

  if (error) {
    console.error(`Failed to fetch vendor ${slug} from Supabase:`, error.message);
    return seedVendors.find((vendor) => vendor.slug === slug) ?? null;
  }

  return data ? normalizeVendor(data as Partial<Vendor> & { id: string }) : null;
}

export async function upsertVendor(vendor: Vendor): Promise<Vendor> {
  if (!hasSupabaseConfig || !supabase) {
    throw new Error("Supabase is not configured for vendor updates.");
  }

  const payload = normalizeVendor(vendor);
  const { data, error } = await supabase.from("vendors").upsert(payload).select().single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeVendor(data as Partial<Vendor> & { id: string });
}

export async function deleteVendor(id: string): Promise<void> {
  if (!hasSupabaseConfig || !supabase) {
    throw new Error("Supabase is not configured for vendor updates.");
  }

  const { error } = await supabase.from("vendors").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function seedVendorCatalog(): Promise<Vendor[]> {
  if (!hasSupabaseConfig || !supabase) {
    throw new Error("Supabase is not configured for seeding.");
  }

  const payload = seedVendors.map((vendor) => normalizeVendor(vendor));
  const { data, error } = await supabase.from("vendors").upsert(payload).select();

  if (error) {
    throw new Error(error.message);
  }

  return orderVendors((data ?? []).map((vendor) => normalizeVendor(vendor as Partial<Vendor> & { id: string })));
}
