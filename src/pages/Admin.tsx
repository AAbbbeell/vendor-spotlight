import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Download, Image, Loader2, LogOut, PencilLine, Plus, Search, Shield, Trash2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { categories, type Vendor, type VendorCategory, eventInfo } from "@/data/vendors";
import { deleteVendor, fetchVendors, upsertVendor } from "@/lib/vendor-store";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

const VENDOR_ASSET_BUCKET = "vendor-assets";

interface VendorFormState {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: VendorCategory;
  featured: boolean;
  banner: string;
  logo: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  instagram: string;
  facebook: string;
  twitter: string;
  tiktok: string;
  address: string;
  lat: string;
  lng: string;
  tags: string;
  gallery: string;
  videos: string;
}

type TemplateTextAlign = "left" | "center" | "right";

interface TemplateTextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontWeight: number;
  align: TemplateTextAlign;
}

interface TemplateImageLayer {
  id: string;
  file: File | null;
  previewUrl: string;
  x: number;
  y: number;
  width: number;
  opacity: number;
}

interface TemplateLayoutPreset {
  textLayers: TemplateTextLayer[];
  imageLayers: Array<Pick<TemplateImageLayer, "x" | "y" | "width" | "opacity">>;
  templateImageDataUrl?: string;
  templateImageName?: string;
  templateImageType?: string;
}

const TEMPLATE_PRESET_STORAGE_KEY = "template-layout-presets-v1";
const TEMPLATE_PRESET_TABLE = "template_layout_presets";

const uploadVendorAsset = async (
  file: File,
  vendorSlug: string,
  folder: "banner" | "logo" | "gallery" | "video",
) => {
  if (!supabase) {
    throw new Error("Supabase is not configured for uploads.");
  }

  const fileExtension = file.name.includes(".") ? file.name.split(".").pop() : "png";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  const safeName = baseName.replace(/[^a-zA-Z0-9._-]/g, "-") || folder;
  const path = `vendors/${vendorSlug}/${folder}-${crypto.randomUUID()}-${safeName}.${fileExtension ?? "png"}`;

  const { error } = await supabase.storage.from(VENDOR_ASSET_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  return supabase.storage.from(VENDOR_ASSET_BUCKET).getPublicUrl(path).data.publicUrl;
};

const blankForm = (): VendorFormState => ({
  id: "",
  slug: "",
  name: "",
  tagline: "",
  description: "",
  category: "food",
  featured: false,
  banner: "",
  logo: "",
  phone: "",
  whatsapp: "",
  email: "",
  website: "",
  instagram: "",
  facebook: "",
  twitter: "",
  tiktok: "",
  address: "",
  lat: "",
  lng: "",
  tags: "",
  gallery: "",
  videos: "",
});

const splitList = (value: string) =>
  value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const countExistingImages = (value: string) => splitList(value).length;
const countExistingVideos = (value: string) => splitList(value).length;

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read selected image."));
    reader.readAsDataURL(file);
  });

const dataUrlToFile = (dataUrl: string, fileName: string, fileType: string) => {
  const [meta, base64Payload] = dataUrl.split(",");
  if (!meta || !base64Payload) {
    throw new Error("Invalid preset image format.");
  }

  const binary = atob(base64Payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new File([bytes], fileName, { type: fileType || "image/png" });
};

const toFormState = (vendor: Vendor): VendorFormState => ({
  id: vendor.id,
  slug: vendor.slug,
  name: vendor.name,
  tagline: vendor.tagline,
  description: vendor.description,
  category: vendor.category,
  featured: vendor.featured,
  banner: vendor.banner,
  logo: vendor.logo,
  phone: vendor.phone,
  whatsapp: vendor.whatsapp,
  email: vendor.email,
  website: vendor.website ?? "",
  instagram: vendor.social.instagram ?? "",
  facebook: vendor.social.facebook ?? "",
  twitter: vendor.social.twitter ?? "",
  tiktok: vendor.social.tiktok ?? "",
  address: vendor.location.address,
  lat: String(vendor.location.lat),
  lng: String(vendor.location.lng),
  tags: vendor.tags.join(", "),
  gallery: vendor.gallery.join("\n"),
  videos: vendor.videos.join("\n"),
});

const toVendor = (form: VendorFormState): Vendor => ({
  id: form.id || crypto.randomUUID(),
  slug: form.slug.trim() || slugify(form.name),
  name: form.name.trim(),
  tagline: form.tagline.trim(),
  description: form.description.trim(),
  category: form.category,
  featured: form.featured,
  banner: form.banner.trim(),
  logo: form.logo.trim(),
  gallery: splitList(form.gallery),
  videos: splitList(form.videos),
  phone: form.phone.trim(),
  whatsapp: form.whatsapp.trim() || form.phone.trim(),
  email: form.email.trim(),
  website: form.website.trim() || undefined,
  social: {
    instagram: form.instagram.trim() || undefined,
    facebook: form.facebook.trim() || undefined,
    twitter: form.twitter.trim() || undefined,
    tiktok: form.tiktok.trim() || undefined,
  },
  location: {
    address: form.address.trim(),
    lat: Number.isFinite(Number(form.lat)) ? Number(form.lat) : 0,
    lng: Number.isFinite(Number(form.lng)) ? Number(form.lng) : 0,
  },
  tags: splitList(form.tags),
});

const Admin = () => {
  const location = useLocation();
  const isTemplateOnlyView = location.pathname === "/admin/template-editor";
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formState, setFormState] = useState<VendorFormState>(blankForm());
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState("");
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<string[]>([]);
  const [videoPreviewUrls, setVideoPreviewUrls] = useState<string[]>([]);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templatePreviewUrl, setTemplatePreviewUrl] = useState("");
  const [templateLayers, setTemplateLayers] = useState<TemplateTextLayer[]>([
    {
      id: crypto.randomUUID(),
      text: "Your text here",
      x: 12,
      y: 14,
      fontSize: 52,
      color: "#ffffff",
      fontWeight: 700,
      align: "left",
    },
  ]);
  const [templateImageLayers, setTemplateImageLayers] = useState<TemplateImageLayer[]>([]);
  const [templatePresets, setTemplatePresets] = useState<Record<string, TemplateLayoutPreset>>({});
  const [selectedTemplatePreset, setSelectedTemplatePreset] = useState("");
  const [templatePresetNames, setTemplatePresetNames] = useState<string[]>([]);
  const [isTemplatePresetLoaded, setIsTemplatePresetLoaded] = useState(false);
  const [isTemplateExporting, setIsTemplateExporting] = useState(false);
  const [templateNaturalWidth, setTemplateNaturalWidth] = useState(0);
  const [templateRenderWidth, setTemplateRenderWidth] = useState(0);
  const templatePreviewImageRef = useRef<HTMLImageElement | null>(null);
  const previewScale = templateNaturalWidth > 0 && templateRenderWidth > 0
    ? templateRenderWidth / templateNaturalWidth
    : 1;

  useEffect(() => {
    if (!bannerFile) {
      setBannerPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(bannerFile);
    setBannerPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [bannerFile]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);

  useEffect(() => {
    if (galleryFiles.length === 0) {
      setGalleryPreviewUrls([]);
      return;
    }

    const previewUrls = galleryFiles.map((file) => URL.createObjectURL(file));
    setGalleryPreviewUrls(previewUrls);

    return () => {
      previewUrls.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
    };
  }, [galleryFiles]);

  useEffect(() => {
    if (videoFiles.length === 0) {
      setVideoPreviewUrls([]);
      return;
    }

    const previewUrls = videoFiles.map((file) => URL.createObjectURL(file));
    setVideoPreviewUrls(previewUrls);

    return () => {
      previewUrls.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
    };
  }, [videoFiles]);

  useEffect(() => {
    if (!templateFile) {
      setTemplatePreviewUrl("");
      setTemplateNaturalWidth(0);
      setTemplateRenderWidth(0);
      return;
    }

    const previewUrl = URL.createObjectURL(templateFile);
    setTemplatePreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [templateFile]);

  useEffect(() => {
    if (!templatePreviewImageRef.current) {
      return;
    }

    const updateRenderWidth = () => {
      const width = templatePreviewImageRef.current?.clientWidth ?? 0;
      setTemplateRenderWidth(width);
    };

    updateRenderWidth();
    window.addEventListener("resize", updateRenderWidth);

    return () => {
      window.removeEventListener("resize", updateRenderWidth);
    };
  }, [templatePreviewUrl]);

  useEffect(() => {
    const loadTemplatePresets = async () => {
      try {
        const raw = localStorage.getItem(TEMPLATE_PRESET_STORAGE_KEY);
        const localParsed = raw ? (JSON.parse(raw) as Record<string, TemplateLayoutPreset>) : {};

        if (!supabase || !session?.user?.id) {
          setTemplatePresets(localParsed);
          setTemplatePresetNames(Object.keys(localParsed).sort((a, b) => a.localeCompare(b)));
          return;
        }

        const { data, error } = await supabase
          .from(TEMPLATE_PRESET_TABLE)
          .select("name,text_layers,image_layers,template_image_data_url,template_image_name,template_image_type")
          .eq("user_id", session.user.id);

        if (error) {
          // Fall back to local presets when table is missing or inaccessible.
          setTemplatePresets(localParsed);
          setTemplatePresetNames(Object.keys(localParsed).sort((a, b) => a.localeCompare(b)));
          return;
        }

        const cloudPresets: Record<string, TemplateLayoutPreset> = {};
        (data ?? []).forEach((row) => {
          if (!row?.name) {
            return;
          }

          cloudPresets[row.name] = {
            textLayers: Array.isArray(row.text_layers) ? (row.text_layers as TemplateTextLayer[]) : [],
            imageLayers: Array.isArray(row.image_layers)
              ? (row.image_layers as Array<Pick<TemplateImageLayer, "x" | "y" | "width" | "opacity">>)
              : [],
            templateImageDataUrl: row.template_image_data_url ?? undefined,
            templateImageName: row.template_image_name ?? undefined,
            templateImageType: row.template_image_type ?? undefined,
          };
        });

        const merged = { ...cloudPresets, ...localParsed };
        setTemplatePresets(merged);
        setTemplatePresetNames(Object.keys(merged).sort((a, b) => a.localeCompare(b)));
        localStorage.setItem(TEMPLATE_PRESET_STORAGE_KEY, JSON.stringify(merged));

        const keysToSync = Object.keys(localParsed).filter((name) => {
          if (!cloudPresets[name]) {
            return true;
          }

          return JSON.stringify(localParsed[name]) !== JSON.stringify(cloudPresets[name]);
        });

        if (keysToSync.length > 0) {
          const rows = keysToSync.map((name) => {
            const preset = localParsed[name];

            return {
              user_id: session.user.id,
              name,
              text_layers: preset.textLayers,
              image_layers: preset.imageLayers,
              template_image_data_url: preset.templateImageDataUrl ?? null,
              template_image_name: preset.templateImageName ?? null,
              template_image_type: preset.templateImageType ?? null,
            };
          });

          const { error: syncError } = await supabase
            .from(TEMPLATE_PRESET_TABLE)
            .upsert(rows, { onConflict: "user_id,name" });

          if (!syncError) {
            toast.success("Existing local presets synced to your account.");
          }
        }
      } catch {
        setTemplatePresets({});
        setTemplatePresetNames([]);
      }
    };

    void loadTemplatePresets();
  }, [session]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setVendors([]);
      return;
    }

    const loadVendors = async () => {
      setLoadingVendors(true);
      try {
        setVendors(await fetchVendors());
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load vendors.");
      } finally {
        setLoadingVendors(false);
      }
    };

    void loadVendors();
  }, [session]);

  const filteredVendors = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return vendors;
    }

    return vendors.filter((vendor) => {
      return [
        vendor.name,
        vendor.slug,
        vendor.tagline,
        vendor.description,
        vendor.category,
        vendor.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [search, vendors]);

  const featuredCount = vendors.filter((vendor) => vendor.featured).length;

  const resetMediaSelection = () => {
    setBannerFile(null);
    setLogoFile(null);
    setGalleryFiles([]);
    setVideoFiles([]);
  };

  const openNewVendor = () => {
    setFormState(blankForm());
    resetMediaSelection();
    setIsDialogOpen(true);
  };

  const openEditVendor = (vendor: Vendor) => {
    setFormState(toFormState(vendor));
    resetMediaSelection();
    setIsDialogOpen(true);
  };

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setAuthError("Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before signing in.");
      return;
    }

    setAuthError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    toast.success("Signed in successfully.");
  };

  const handleSignOut = async () => {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    toast.success("Signed out.");
  };

  const handleSaveVendor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const baseVendor = toVendor(formState);
      const existingGallery = splitList(formState.gallery);

      const [bannerUrl, logoUrl, uploadedGalleryUrls] = await Promise.all([
        bannerFile ? uploadVendorAsset(bannerFile, baseVendor.slug, "banner") : Promise.resolve(baseVendor.banner),
        logoFile ? uploadVendorAsset(logoFile, baseVendor.slug, "logo") : Promise.resolve(baseVendor.logo),
        galleryFiles.length > 0
          ? Promise.all(galleryFiles.map((file) => uploadVendorAsset(file, baseVendor.slug, "gallery")))
          : Promise.resolve([] as string[]),
      ]);

      const uploadedVideoUrls =
        videoFiles.length > 0
          ? await Promise.all(videoFiles.map((file) => uploadVendorAsset(file, baseVendor.slug, "video")))
          : [];

      const savedVendor = await upsertVendor({
        ...baseVendor,
        banner: bannerUrl,
        logo: logoUrl,
        gallery: [...existingGallery, ...uploadedGalleryUrls],
        videos: [...splitList(formState.videos), ...uploadedVideoUrls],
      });
      setVendors((current) => {
        const filtered = current.filter((vendor) => vendor.id !== savedVendor.id);
        return [savedVendor, ...filtered].sort((left, right) => {
          if (left.featured !== right.featured) {
            return left.featured ? -1 : 1;
          }
          return left.name.localeCompare(right.name);
        });
      });
      resetMediaSelection();
      setIsDialogOpen(false);
      toast.success(`Saved ${savedVendor.name}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save vendor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vendor: Vendor) => {
    if (!window.confirm(`Delete ${vendor.name}? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteVendor(vendor.id);
      setVendors((current) => current.filter((item) => item.id !== vendor.id));
      toast.success(`${vendor.name} deleted.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete vendor.");
    }
  };

  const addTemplateLayer = () => {
    setIsTemplatePresetLoaded(false);
    setTemplateLayers((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        text: "New text",
        x: 50,
        y: 50,
        fontSize: 36,
        color: "#ffffff",
        fontWeight: 700,
        align: "center",
      },
    ]);
  };

  const updateTemplateLayer = (id: string, patch: Partial<TemplateTextLayer>) => {
    setTemplateLayers((current) => current.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)));
  };

  const removeTemplateLayer = (id: string) => {
    setTemplateLayers((current) => current.filter((layer) => layer.id !== id));
  };

  const addTemplateImageLayer = () => {
    setIsTemplatePresetLoaded(false);
    setTemplateImageLayers((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        file: null,
        previewUrl: "",
        x: 10,
        y: 10,
        width: 20,
        opacity: 100,
      },
    ]);
  };

  const updateTemplateImageLayer = (id: string, patch: Partial<TemplateImageLayer>) => {
    setTemplateImageLayers((current) => current.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)));
  };

  const setTemplateImageLayerFile = (id: string, file: File | null) => {
    setTemplateImageLayers((current) => {
      return current.map((layer) => {
        if (layer.id !== id) {
          return layer;
        }

        if (layer.previewUrl) {
          URL.revokeObjectURL(layer.previewUrl);
        }

        return {
          ...layer,
          file,
          previewUrl: file ? URL.createObjectURL(file) : "",
        };
      });
    });
  };

  const removeTemplateImageLayer = (id: string) => {
    setTemplateImageLayers((current) => {
      const target = current.find((layer) => layer.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }

      return current.filter((layer) => layer.id !== id);
    });
  };

  const readTemplatePresets = (): Record<string, TemplateLayoutPreset> => {
    return templatePresets;
  };

  const writeTemplatePresets = async (presets: Record<string, TemplateLayoutPreset>) => {
    setTemplatePresets(presets);
    const names = Object.keys(presets).sort((a, b) => a.localeCompare(b));
    setTemplatePresetNames(names);
    localStorage.setItem(TEMPLATE_PRESET_STORAGE_KEY, JSON.stringify(presets));

    if (!supabase || !session?.user?.id) {
      return;
    }

    const entries = Object.entries(presets);
    const { error: deleteError } = await supabase
      .from(TEMPLATE_PRESET_TABLE)
      .delete()
      .eq("user_id", session.user.id);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    if (entries.length === 0) {
      return;
    }

    const rows = entries.map(([name, preset]) => ({
      user_id: session.user.id,
      name,
      text_layers: preset.textLayers,
      image_layers: preset.imageLayers,
      template_image_data_url: preset.templateImageDataUrl ?? null,
      template_image_name: preset.templateImageName ?? null,
      template_image_type: preset.templateImageType ?? null,
    }));

    const { error: insertError } = await supabase.from(TEMPLATE_PRESET_TABLE).insert(rows);
    if (insertError) {
      throw new Error(insertError.message);
    }
  };

  const updatePresetTemplateImage = async (presetName: string, file: File | null) => {
    if (!presetName) {
      return;
    }

    const presets = readTemplatePresets();
    const preset = presets[presetName];
    if (!preset) {
      return;
    }

    if (!file) {
      presets[presetName] = {
        ...preset,
        templateImageDataUrl: undefined,
        templateImageName: undefined,
        templateImageType: undefined,
      };
      await writeTemplatePresets(presets);
      return;
    }

    const dataUrl = await fileToDataUrl(file);
    presets[presetName] = {
      ...preset,
      templateImageDataUrl: dataUrl,
      templateImageName: file.name,
      templateImageType: file.type,
    };
    await writeTemplatePresets(presets);
  };

  const handleTemplateImageChange = async (file: File | null) => {
    setTemplateFile(file);

    if (!selectedTemplatePreset) {
      return;
    }

    try {
      await updatePresetTemplateImage(selectedTemplatePreset, file);
      if (file) {
        toast.success("Template image saved to selected preset.");
      }
    } catch {
      toast.error("Could not save template image in preset. The image may be too large for browser storage.");
    }
  };

  const loadTemplatePreset = (name: string) => {
    const presets = readTemplatePresets();
    const preset = presets[name];

    if (!preset) {
      toast.error("Selected preset was not found.");
      return;
    }

    templateImageLayers.forEach((layer) => {
      if (layer.previewUrl) {
        URL.revokeObjectURL(layer.previewUrl);
      }
    });

    setTemplateLayers(
      preset.textLayers.map((layer) => ({
        ...layer,
        id: crypto.randomUUID(),
      })),
    );
    setTemplateImageLayers(
      preset.imageLayers.map((layer) => ({
        id: crypto.randomUUID(),
        file: null,
        previewUrl: "",
        x: layer.x,
        y: layer.y,
        width: layer.width,
        opacity: layer.opacity,
      })),
    );

    if (preset.templateImageDataUrl) {
      try {
        const file = dataUrlToFile(
          preset.templateImageDataUrl,
          preset.templateImageName ?? "preset-template.png",
          preset.templateImageType ?? "image/png",
        );
        setTemplateFile(file);
      } catch {
        setTemplateFile(null);
        toast.error("Preset layout loaded, but template image could not be restored.");
      }
    } else {
      setTemplateFile(null);
    }

    setSelectedTemplatePreset(name);
    setIsTemplatePresetLoaded(true);
    toast.success(`Preset \"${name}\" loaded.${preset.templateImageDataUrl ? "" : " Re-upload template and overlay images if needed."}`);
  };

  const saveLoadedPreset = async () => {
    if (!selectedTemplatePreset) {
      toast.error("Select and load a preset before saving.");
      return;
    }

    const presets = readTemplatePresets();
    const existingPreset = presets[selectedTemplatePreset];
    if (!existingPreset) {
      toast.error("Selected preset was not found.");
      return;
    }

    try {
      let templateImageDataUrl = existingPreset.templateImageDataUrl;
      let templateImageName = existingPreset.templateImageName;
      let templateImageType = existingPreset.templateImageType;

      if (templateFile) {
        templateImageDataUrl = await fileToDataUrl(templateFile);
        templateImageName = templateFile.name;
        templateImageType = templateFile.type;
      }

      presets[selectedTemplatePreset] = {
        textLayers: templateLayers,
        imageLayers: templateImageLayers.map((layer) => ({
          x: layer.x,
          y: layer.y,
          width: layer.width,
          opacity: layer.opacity,
        })),
        templateImageDataUrl,
        templateImageName,
        templateImageType,
      };

      await writeTemplatePresets(presets);
      toast.success(`Preset \"${selectedTemplatePreset}\" updated.`);
    } catch {
      toast.error("Could not save this preset. The image may be too large, or Supabase presets table is not set up yet.");
    }
  };

  const exportTemplateImage = async () => {
    if (!templateFile) {
      toast.error("Select a template image first.");
      return;
    }

    setIsTemplateExporting(true);

    try {
      const bitmap = await createImageBitmap(templateFile);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;

      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas is not available in this browser.");
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      // Ensure canvas text metrics use the same loaded font as the preview.
      if ("fonts" in document) {
        await document.fonts.ready;
      }

      for (const layer of templateImageLayers) {
        if (!layer.file) {
          continue;
        }

        const imageBitmap = await createImageBitmap(layer.file);
        const x = (Math.max(0, Math.min(100, layer.x)) / 100) * canvas.width;
        const y = (Math.max(0, Math.min(100, layer.y)) / 100) * canvas.height;
        const targetWidth = (Math.max(1, Math.min(100, layer.width)) / 100) * canvas.width;
        const targetHeight = (imageBitmap.height / imageBitmap.width) * targetWidth;
        const opacity = Math.max(0, Math.min(100, layer.opacity)) / 100;

        context.save();
        context.globalAlpha = opacity;
        context.drawImage(imageBitmap, x, y, targetWidth, targetHeight);
        context.restore();
      }

      templateLayers.forEach((layer) => {
        if (!layer.text.trim()) {
          return;
        }

        const x = (Math.max(0, Math.min(100, layer.x)) / 100) * canvas.width;
        const y = (Math.max(0, Math.min(100, layer.y)) / 100) * canvas.height;
        const safeFontSize = Math.max(8, layer.fontSize);
        const safeWeight = Math.max(100, Math.min(900, layer.fontWeight));
        const lines = layer.text.split("\n");

        context.font = `${safeWeight} ${safeFontSize}px Raleway, sans-serif`;
        context.fillStyle = layer.color;
        context.textAlign = layer.align;
        context.textBaseline = "top";

        lines.forEach((line, lineIndex) => {
          context.fillText(line, x, y + lineIndex * safeFontSize * 1.2);
        });
      });

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((output) => resolve(output), "image/png");
      });

      if (!blob) {
        throw new Error("Unable to generate the final image.");
      }

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const baseName = templateFile.name.replace(/\.[^.]+$/, "");
      const safeName = slugify(baseName) || "edited-template";

      link.href = downloadUrl;
      link.download = `${safeName}-edited.png`;
      link.click();

      URL.revokeObjectURL(downloadUrl);
      toast.success("Image downloaded in high-quality PNG format.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to export image.");
    } finally {
      setIsTemplateExporting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!supabase) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-16 max-w-3xl">
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" /> Supabase not configured
              </CardTitle>
              <CardDescription>
                Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable admin authentication and vendor management.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>
                The admin page is ready, but it needs Supabase credentials before sign-in and CRUD operations will work.
              </p>
              <p>
                Create a vendors table in Supabase with text id, slug, name, tagline, description, category, featured,
                banner, logo, gallery, videos, phone, whatsapp, email, website, social, location, and tags columns.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-16 max-w-5xl grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              <Shield className="h-4 w-4" /> Admin access
            </span>
            <div className="space-y-3">
              <h1 className="font-display text-4xl md:text-5xl font-extrabold text-foreground">Vendor management</h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Sign in with Supabase Auth to create, edit, seed, and delete vendors for {eventInfo.name}.
              </p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>What this manages</CardTitle>
                <CardDescription>
                  Public vendor cards, vendor profile pages, and the data that powers search and category filters.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>1. Authenticate with Supabase Auth.</p>
                <p>2. Load your vendors from the Supabase table.</p>
                <p>3. Edit or seed vendor records from the dashboard.</p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-2xl">
            <CardHeader>
              <CardTitle>Sign in</CardTitle>
              <CardDescription>Use a Supabase Auth email and password account with access to your project.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} required />
                </div>
                {authError && <p className="text-sm text-destructive">{authError}</p>}
                <Button type="submit" className="w-full">Sign in</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/60 bg-card/40 backdrop-blur-sm">
        <div className="container py-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Admin dashboard</p>
            <h1 className="font-display text-3xl font-bold text-foreground">
              {isTemplateOnlyView ? "Template image editor" : "Vendor manager"}
            </h1>
            <p className="text-sm text-muted-foreground">{eventInfo.name}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isTemplateOnlyView ? (
              <Button variant="outline" asChild>
                <Link to="/admin">
                  <PencilLine className="mr-2 h-4 w-4" /> Vendor manager
                </Link>
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link to="/admin/template-editor">
                  <Image className="mr-2 h-4 w-4" /> Template editor
                </Link>
              </Button>
            )}
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </Button>
            {!isTemplateOnlyView && (
              <Button onClick={openNewVendor}>
                <Plus className="mr-2 h-4 w-4" /> New vendor
              </Button>
            )}
          </div>
        </div>
      </div>

      <main className="container py-10 space-y-8">
        {!isTemplateOnlyView && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total vendors</CardDescription>
                <CardTitle className="text-3xl">{vendors.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Featured vendors</CardDescription>
                <CardTitle className="text-3xl">{featuredCount}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Supabase status</CardDescription>
                <CardTitle className="text-xl">Connected</CardTitle>
              </CardHeader>
            </Card>
          </div>
        )}

        {isTemplateOnlyView && (
          <Card>
          <CardHeader>
            <CardTitle>Template image editor</CardTitle>
            <CardDescription>
              Upload a template image, place custom text at exact positions, then download a high-quality PNG.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1.1fr_1.4fr]">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template-image">Template image</Label>
                  <Input
                    id="template-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) => {
                      void handleTemplateImageChange(event.target.files?.[0] ?? null);
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Best quality is retained by exporting to PNG at the original image dimensions. When a preset is selected, this image is also saved into that preset.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-border p-4">
                  <div className="space-y-2">
                    <Label>Preset layout</Label>
                    <Select
                      value={selectedTemplatePreset}
                      onValueChange={(value) => {
                        setSelectedTemplatePreset(value);
                        loadTemplatePreset(value);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a saved layout" />
                      </SelectTrigger>
                      <SelectContent>
                        {templatePresetNames.length === 0 ? (
                          <SelectItem value="__no-presets" disabled>
                            No saved presets
                          </SelectItem>
                        ) : (
                          templatePresetNames.map((name) => (
                            <SelectItem key={name} value={name}>
                              {name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Presets auto-load when selected. They keep text and image positions/styles; image files are re-uploaded after load.
                    </p>
                  </div>

                  {selectedTemplatePreset && (
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsTemplatePresetLoaded(false)}>
                        Unlock layout editing
                      </Button>
                      <Button type="button" variant="outline" onClick={() => void saveLoadedPreset()}>
                        Save loaded preset
                      </Button>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <Label>Image layers</Label>
                  {!isTemplatePresetLoaded && (
                    <Button type="button" variant="outline" onClick={addTemplateImageLayer}>
                      <Plus className="mr-2 h-4 w-4" /> Add image
                    </Button>
                  )}
                </div>

                {templateImageLayers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No image layers yet.</p>
                ) : (
                  <div className="space-y-3">
                    {templateImageLayers.map((layer, index) => (
                      <div key={layer.id} className="space-y-3 rounded-xl border border-border p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-foreground">Image {index + 1}</p>
                          {!isTemplatePresetLoaded && (
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeTemplateImageLayer(layer.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label>Image file</Label>
                          <Input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(event) => setTemplateImageLayerFile(layer.id, event.target.files?.[0] ?? null)}
                          />
                        </div>

                        {layer.previewUrl ? (
                          <img src={layer.previewUrl} alt={`Layer ${index + 1} preview`} className="h-20 rounded-lg border border-border object-contain" />
                        ) : (
                          <div className="flex h-16 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                            No image selected
                          </div>
                        )}

                        {!isTemplatePresetLoaded && (
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label>X position (%)</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={layer.x}
                                onChange={(event) => {
                                  const x = Number(event.target.value);
                                  updateTemplateImageLayer(layer.id, { x: Number.isFinite(x) ? x : 0 });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Y position (%)</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={layer.y}
                                onChange={(event) => {
                                  const y = Number(event.target.value);
                                  updateTemplateImageLayer(layer.id, { y: Number.isFinite(y) ? y : 0 });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Width (%)</Label>
                              <Input
                                type="number"
                                min={1}
                                max={100}
                                value={layer.width}
                                onChange={(event) => {
                                  const width = Number(event.target.value);
                                  updateTemplateImageLayer(layer.id, { width: Number.isFinite(width) ? width : 20 });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Opacity (%)</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={layer.opacity}
                                onChange={(event) => {
                                  const opacity = Number(event.target.value);
                                  updateTemplateImageLayer(layer.id, { opacity: Number.isFinite(opacity) ? opacity : 100 });
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Label>Text layers</Label>
                  {!isTemplatePresetLoaded && (
                    <Button type="button" variant="outline" onClick={addTemplateLayer}>
                      <Plus className="mr-2 h-4 w-4" /> Add text
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  {templateLayers.map((layer, index) => (
                    <div key={layer.id} className="space-y-3 rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-foreground">Layer {index + 1}</p>
                        {!isTemplatePresetLoaded && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeTemplateLayer(layer.id)}
                            disabled={templateLayers.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Text</Label>
                        <Textarea
                          rows={3}
                          value={layer.text}
                          onChange={(event) => updateTemplateLayer(layer.id, { text: event.target.value })}
                        />
                      </div>

                      {!isTemplatePresetLoaded && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>X position (%)</Label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={layer.x}
                              onChange={(event) => {
                                const x = Number(event.target.value);
                                updateTemplateLayer(layer.id, { x: Number.isFinite(x) ? x : 0 });
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Y position (%)</Label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={layer.y}
                              onChange={(event) => {
                                const y = Number(event.target.value);
                                updateTemplateLayer(layer.id, { y: Number.isFinite(y) ? y : 0 });
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Font size (px)</Label>
                            <Input
                              type="number"
                              min={8}
                              value={layer.fontSize}
                              onChange={(event) => {
                                const fontSize = Number(event.target.value);
                                updateTemplateLayer(layer.id, { fontSize: Number.isFinite(fontSize) ? fontSize : 8 });
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Font weight</Label>
                            <Input
                              type="number"
                              min={100}
                              max={900}
                              step={100}
                              value={layer.fontWeight}
                              onChange={(event) => {
                                const fontWeight = Number(event.target.value);
                                updateTemplateLayer(layer.id, { fontWeight: Number.isFinite(fontWeight) ? fontWeight : 700 });
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Color</Label>
                            <Input
                              type="color"
                              value={layer.color}
                              onChange={(event) => updateTemplateLayer(layer.id, { color: event.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Alignment</Label>
                            <Select
                              value={layer.align}
                              onValueChange={(value) => updateTemplateLayer(layer.id, { align: value as TemplateTextAlign })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select alignment" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="center">Center</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <Button type="button" onClick={() => void exportTemplateImage()} disabled={!templateFile || isTemplateExporting}>
                  {isTemplateExporting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Download edited image
                </Button>
              </div>

              <div className="space-y-3">
                <Label>Live preview</Label>
                {templatePreviewUrl ? (
                  <div className="overflow-auto rounded-xl border border-border bg-muted/40 p-3">
                    <div className="relative mx-auto w-fit">
                      <img
                        ref={templatePreviewImageRef}
                        src={templatePreviewUrl}
                        alt="Template preview"
                        className="block max-h-[560px] w-auto max-w-full rounded-lg"
                        onLoad={(event) => {
                          setTemplateNaturalWidth(event.currentTarget.naturalWidth);
                          setTemplateRenderWidth(event.currentTarget.clientWidth);
                        }}
                      />
                      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                        {templateImageLayers.map((layer) => (
                          layer.previewUrl ? (
                            <img
                              key={layer.id}
                              src={layer.previewUrl}
                              alt="Overlay"
                              className="absolute"
                              style={{
                                left: `${layer.x}%`,
                                top: `${layer.y}%`,
                                width: `${Math.max(1, Math.min(100, layer.width))}%`,
                                opacity: Math.max(0, Math.min(100, layer.opacity)) / 100,
                              }}
                            />
                          ) : null
                        ))}
                        {templateLayers.map((layer) => (
                          <p
                            key={layer.id}
                            className="absolute m-0 whitespace-pre-wrap"
                            style={{
                              left: `${layer.x}%`,
                              top: `${layer.y}%`,
                              color: layer.color,
                              fontSize: `${Math.max(8, layer.fontSize) * previewScale}px`,
                              fontWeight: Math.max(100, Math.min(900, layer.fontWeight)),
                              fontFamily: "Raleway, sans-serif",
                              lineHeight: 1.2,
                              textAlign: layer.align,
                              transform: layer.align === "center"
                                ? "translateX(-50%)"
                                : layer.align === "right"
                                  ? "translateX(-100%)"
                                  : "none",
                            }}
                          >
                            {layer.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-border bg-muted text-sm text-muted-foreground">
                    Upload a template image to start editing.
                  </div>
                )}
              </div>
            </div>
          </CardContent>
          </Card>
        )}

        {!isTemplateOnlyView && (
          <Card>
            <CardHeader>
              <CardTitle>Vendor library</CardTitle>
              <CardDescription>Search, edit, add, or remove vendors from the event catalog.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative max-w-xl w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search vendors by name, slug, category, or tags"
                  className="pl-9"
                />
              </div>
              <div className="text-sm text-muted-foreground">
                Showing {filteredVendors.length} of {vendors.length}
              </div>
            </div>

            {loadingVendors ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading vendors...
              </div>
            ) : filteredVendors.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
                No vendors match your search.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredVendors.map((vendor) => {
                  const category = categories.find((item) => item.value === vendor.category);

                  return (
                    <Card key={vendor.id} className="overflow-hidden">
                      <div className="h-40 w-full overflow-hidden bg-muted">
                        <img src={vendor.banner} alt={vendor.name} className="h-full w-full object-cover" />
                      </div>
                      <CardContent className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-foreground">{vendor.name}</h3>
                            <p className="text-sm text-muted-foreground">{vendor.tagline}</p>
                          </div>
                          {vendor.featured && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">Featured</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          <span className="rounded-full bg-secondary px-2.5 py-1">{category?.emoji} {category?.label}</span>
                          <span className="rounded-full bg-secondary px-2.5 py-1">{vendor.slug}</span>
                        </div>
                        <p className="line-clamp-3 text-sm text-muted-foreground">{vendor.description}</p>
                        <Separator />
                        <div className="flex gap-2">
                          <Button variant="outline" className="flex-1" onClick={() => openEditVendor(vendor)}>
                            <PencilLine className="mr-2 h-4 w-4" /> Edit
                          </Button>
                          <Button variant="destructive" className="flex-1" onClick={() => void handleDelete(vendor)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
            </CardContent>
          </Card>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{formState.id ? "Edit vendor" : "New vendor"}</DialogTitle>
            <DialogDescription>Update the record that powers the public vendor pages.</DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[75vh] pr-4">
            <form onSubmit={handleSaveVendor} className="space-y-6 pb-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="name">Vendor name</Label>
                  <Input id="name" value={formState.name} onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={formState.slug} onChange={(event) => setFormState((current) => ({ ...current, slug: event.target.value }))} placeholder="auto-generated from name if empty" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={formState.category} onValueChange={(value) => setFormState((current) => ({ ...current, category: value as VendorCategory }))}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.emoji} {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input id="tagline" value={formState.tagline} onChange={(event) => setFormState((current) => ({ ...current, tagline: event.target.value }))} required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" rows={5} value={formState.description} onChange={(event) => setFormState((current) => ({ ...current, description: event.target.value }))} required />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <Label htmlFor="banner">Banner image</Label>
                  <Input id="banner" type="file" accept="image/*" onChange={(event) => setBannerFile(event.target.files?.[0] ?? null)} />
                  <p className="text-xs text-muted-foreground">Choose an image to upload to Supabase Storage. Leave it empty to keep the current banner.</p>
                  {(bannerPreviewUrl || formState.banner) ? (
                    <div className="overflow-hidden rounded-xl border border-border bg-muted">
                      <img src={bannerPreviewUrl || formState.banner} alt="Banner preview" className="h-36 w-full object-cover" />
                    </div>
                  ) : (
                    <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border bg-muted text-sm text-muted-foreground">
                      No banner selected
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <Label htmlFor="logo">Logo image</Label>
                  <Input id="logo" type="file" accept="image/*" onChange={(event) => setLogoFile(event.target.files?.[0] ?? null)} />
                  <p className="text-xs text-muted-foreground">Choose an image to upload to Supabase Storage. Leave it empty to keep the current logo.</p>
                  {(logoPreviewUrl || formState.logo) ? (
                    <div className="overflow-hidden rounded-xl border border-border bg-muted flex items-center justify-center p-6">
                      <img src={logoPreviewUrl || formState.logo} alt="Logo preview" className="h-28 w-28 rounded-2xl object-cover" />
                    </div>
                  ) : (
                    <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border bg-muted text-sm text-muted-foreground">
                      No logo selected
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={formState.phone} onChange={(event) => setFormState((current) => ({ ...current, phone: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <Input id="whatsapp" value={formState.whatsapp} onChange={(event) => setFormState((current) => ({ ...current, whatsapp: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={formState.email} onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" value={formState.website} onChange={(event) => setFormState((current) => ({ ...current, website: event.target.value }))} />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input id="instagram" value={formState.instagram} onChange={(event) => setFormState((current) => ({ ...current, instagram: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input id="facebook" value={formState.facebook} onChange={(event) => setFormState((current) => ({ ...current, facebook: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter">X / Twitter</Label>
                  <Input id="twitter" value={formState.twitter} onChange={(event) => setFormState((current) => ({ ...current, twitter: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tiktok">TikTok</Label>
                  <Input id="tiktok" value={formState.tiktok} onChange={(event) => setFormState((current) => ({ ...current, tiktok: event.target.value }))} />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" value={formState.address} onChange={(event) => setFormState((current) => ({ ...current, address: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="featured" className="block mb-2">Featured</Label>
                  <div className="flex h-10 items-center rounded-md border border-input px-3">
                    <Switch checked={formState.featured} onCheckedChange={(checked) => setFormState((current) => ({ ...current, featured: checked }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lat">Latitude</Label>
                  <Input id="lat" value={formState.lat} onChange={(event) => setFormState((current) => ({ ...current, lat: event.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lng">Longitude</Label>
                  <Input id="lng" value={formState.lng} onChange={(event) => setFormState((current) => ({ ...current, lng: event.target.value }))} required />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Textarea id="tags" rows={4} value={formState.tags} onChange={(event) => setFormState((current) => ({ ...current, tags: event.target.value }))} placeholder="One tag per line or comma-separated" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="gallery">Gallery images</Label>
                    <Input id="gallery" type="file" accept="image/*" multiple onChange={(event) => setGalleryFiles(Array.from(event.target.files ?? []))} />
                    <p className="text-xs text-muted-foreground">New uploads will be appended to the current gallery images.</p>
                    <div className="grid grid-cols-2 gap-3">
                      {galleryPreviewUrls.length > 0 ? (
                        galleryPreviewUrls.map((previewUrl) => (
                          <img key={previewUrl} src={previewUrl} alt="Gallery preview" className="h-24 w-full rounded-xl object-cover border border-border" />
                        ))
                      ) : splitList(formState.gallery).map((imageUrl) => (
                        <img key={imageUrl} src={imageUrl} alt="Gallery preview" className="h-24 w-full rounded-xl object-cover border border-border" />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Current gallery images: {countExistingImages(formState.gallery)}. Selected uploads: {galleryFiles.length}.
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="videos">Video uploads</Label>
                  <Input id="videos" type="file" accept="video/*" multiple onChange={(event) => setVideoFiles(Array.from(event.target.files ?? []))} />
                  <p className="text-xs text-muted-foreground">New uploads will be appended to the current videos.</p>
                  <div className="grid gap-3">
                    {videoPreviewUrls.length > 0 ? (
                      videoPreviewUrls.map((previewUrl) => (
                        <video key={previewUrl} src={previewUrl} className="h-40 w-full rounded-xl border border-border bg-black object-cover" controls />
                      ))
                    ) : splitList(formState.videos).length > 0 ? (
                      splitList(formState.videos).map((videoUrl) => (
                        <div key={videoUrl} className="rounded-xl border border-border bg-muted p-3 text-sm text-muted-foreground truncate">
                          Current video: {videoUrl}
                        </div>
                      ))
                    ) : (
                      <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border bg-muted text-sm text-muted-foreground">
                        No videos selected
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current videos: {countExistingVideos(formState.videos)}. Selected uploads: {videoFiles.length}.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Save vendor
                </Button>
              </div>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
