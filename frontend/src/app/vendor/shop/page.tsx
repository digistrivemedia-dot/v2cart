"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/client";
import { toast } from "sonner";
import {
  HiPhotograph, HiColorSwatch, HiAnnotation,
  HiPhone, HiMail, HiExternalLink, HiViewGrid, HiX,
} from "react-icons/hi";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

type ButtonStyle = "rounded" | "sharp" | "pill";
type CardStyle   = "standard" | "minimal" | "bordered";
type Layout      = "grid" | "list";

const BUTTON_STYLES: { value: ButtonStyle; label: string; cls: string }[] = [
  { value: "rounded", label: "Rounded", cls: "rounded-lg" },
  { value: "sharp",   label: "Sharp",   cls: "rounded-none" },
  { value: "pill",    label: "Pill",    cls: "rounded-full" },
];
const CARD_STYLES: { value: CardStyle; label: string; desc: string }[] = [
  { value: "standard", label: "Standard", desc: "Shadow + border" },
  { value: "minimal",  label: "Minimal",  desc: "Clean, no border" },
  { value: "bordered", label: "Bordered", desc: "Bold outline" },
];
const LAYOUTS: { value: Layout; label: string; desc: string }[] = [
  { value: "grid", label: "Grid", desc: "Product tiles" },
  { value: "list", label: "List", desc: "Stacked rows" },
];

export default function VendorShopSettings() {
  const { data: session } = useSession();
  const user   = session?.user as any;
  const userId = user?.id || user?._id || "";

  const [pageLoading, setPageLoading] = useState(true);
  const [saving,      setSaving]      = useState(false);

  // Images — URL saved on server, preview shown locally
  const [logoUrl,       setLogoUrl]       = useState("");
  const [logoPreview,   setLogoPreview]   = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const [bannerUrl,       setBannerUrl]       = useState("");
  const [bannerPreview,   setBannerPreview]   = useState("");
  const [bannerUploading, setBannerUploading] = useState(false);

  // Appearance
  const [themeColor,  setThemeColor]  = useState("#0D1B3E");
  const [bgColor,     setBgColor]     = useState("#F8FAFC");
  const [accentColor, setAccentColor] = useState("#F59E0B");
  const [buttonStyle, setButtonStyle] = useState<ButtonStyle>("rounded");
  const [cardStyle,   setCardStyle]   = useState<CardStyle>("standard");
  const [layout,      setLayout]      = useState<Layout>("grid");

  // Content
  const [tagline,     setTagline]     = useState("");
  const [description, setDescription] = useState("");
  const [phone,       setPhone]       = useState("");
  const [email,       setEmail]       = useState("");

  // ── Load saved settings on mount ─────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;
    fetch(`${API}/vendor/shop-settings`, { credentials: "include" })
      .then(r => r.json())
      .then(({ shopSettings: s }) => {
        if (!s) return;
        if (s.logo)         { setLogoUrl(s.logo);     setLogoPreview(s.logo); }
        if (s.banner)       { setBannerUrl(s.banner); setBannerPreview(s.banner); }
        if (s.themeColor)   setThemeColor(s.themeColor);
        if (s.bgColor)      setBgColor(s.bgColor);
        if (s.accentColor)  setAccentColor(s.accentColor);
        if (s.buttonStyle)  setButtonStyle(s.buttonStyle);
        if (s.cardStyle)    setCardStyle(s.cardStyle);
        if (s.layout)       setLayout(s.layout);
        if (s.tagline)      setTagline(s.tagline);
        if (s.description)  setDescription(s.description);
        if (s.phone)        setPhone(s.phone);
        if (s.contactEmail) setEmail(s.contactEmail);
      })
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, [userId]);

  // ── Image upload helper ───────────────────────────────────────────────────
  const handleImageSelect = (
    type: "logo" | "banner",
    setUploading: (v: boolean) => void,
    setPreview: (v: string) => void,
    setUrl: (v: string) => void,
    maxMB: number,
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxMB * 1024 * 1024) {
      toast.error(`Image must be under ${maxMB}MB`);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setPreview(base64);
      setUploading(true);
      try {
        const res = await fetch(`${API}/vendor/shop-images`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, image: base64 }),
        });
        const data = await res.json();
        if (data.success) {
          setUrl(data.url);
          toast.success(`${type === "logo" ? "Logo" : "Banner"} uploaded!`);
        } else {
          throw new Error();
        }
      } catch {
        toast.error("Upload failed. Try again.");
        setPreview("");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // ── Save all text/style settings ─────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/vendor/shop-settings`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeColor, bgColor, accentColor,
          buttonStyle, cardStyle, layout,
          tagline, description, phone,
          contactEmail: email,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Shop settings saved!");
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const shopUrl = userId ? `/shop/${userId}` : null;

  if (pageLoading) return (
    <div className="flex items-center justify-center h-48 text-slate-400 text-sm">Loading your settings…</div>
  );

  return (
    <div className="space-y-6 max-w-2xl">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Shop</h1>
          <p className="text-slate-600 mt-1">Customize how your shop looks to customers</p>
        </div>
        {shopUrl && (
          <a href={shopUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium">
            <HiExternalLink className="w-4 h-4" /> View Shop
          </a>
        )}
      </div>

      {/* ── Logo & Banner ─────────────────────────────────────────────── */}
      <Section icon={HiPhotograph} title="Logo & Banner">
        <div className="space-y-5">

          {/* Logo */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Shop Logo</p>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                {logoPreview
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                  : <span className="text-3xl">🏪</span>}
                {logoUploading && (
                  <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer text-sm font-medium text-slate-700 transition-colors">
                  <HiPhotograph className="w-4 h-4" />
                  {logoPreview ? "Change Logo" : "Upload Logo"}
                  <input type="file" accept="image/*" className="hidden"
                    onChange={handleImageSelect("logo", setLogoUploading, setLogoPreview, setLogoUrl, 2)} />
                </label>
                {logoPreview && (
                  <button onClick={() => { setLogoPreview(""); setLogoUrl(""); }}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600">
                    <HiX className="w-3 h-3" /> Remove
                  </button>
                )}
                <p className="text-xs text-slate-400">PNG/JPG up to 2MB · Square image recommended</p>
              </div>
            </div>
          </div>

          {/* Banner */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Shop Banner</p>
            {bannerPreview ? (
              <div className="relative rounded-xl overflow-hidden h-32 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
                {bannerUploading && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                <button onClick={() => { setBannerPreview(""); setBannerUrl(""); }}
                  className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600">
                  <HiX className="w-3 h-3" /> Remove
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-32 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <HiPhotograph className="w-7 h-7 text-slate-300 mb-1" />
                <span className="text-sm font-medium text-slate-600">Upload banner image</span>
                <span className="text-xs text-slate-400 mt-0.5">PNG/JPG up to 5MB · 1200×300 recommended</span>
                <input type="file" accept="image/*" className="hidden"
                  onChange={handleImageSelect("banner", setBannerUploading, setBannerPreview, setBannerUrl, 5)} />
              </label>
            )}
          </div>
        </div>
      </Section>

      {/* ── Appearance ───────────────────────────────────────────────── */}
      <Section icon={HiColorSwatch} title="Appearance">
        <div className="space-y-6">

          {/* Colour pickers */}
          <div className="grid grid-cols-3 gap-4">
            <ColorPicker label="Header Color"    hint="Top bar & title" value={themeColor}  onChange={setThemeColor} />
            <ColorPicker label="Page Background" hint="Page bg color"   value={bgColor}     onChange={setBgColor} />
            <ColorPicker label="Accent Color"    hint="Buttons & links" value={accentColor} onChange={setAccentColor} />
          </div>

          {/* Live preview */}
          <div className="rounded-xl overflow-hidden border border-slate-200 text-xs">
            <div className="px-4 py-3 font-semibold text-white" style={{ backgroundColor: themeColor }}>
              {logoPreview
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={logoPreview} alt="logo" className="h-6 inline-block rounded" />
                : "Shop Header"}
            </div>
            <div className="px-4 py-4 flex items-center gap-3" style={{ backgroundColor: bgColor }}>
              <span className="text-slate-600">Sample product card</span>
              <button className="px-3 py-1.5 text-white font-medium text-xs" style={{
                backgroundColor: accentColor,
                borderRadius: buttonStyle === "pill" ? "9999px" : buttonStyle === "sharp" ? "0" : "8px",
              }}>Add to Cart</button>
            </div>
          </div>

          {/* Button style */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Button Style</p>
            <div className="flex gap-3">
              {BUTTON_STYLES.map(s => (
                <button key={s.value} onClick={() => setButtonStyle(s.value)}
                  className={`flex-1 py-2 text-sm font-medium border transition-colors ${s.cls} ${
                    buttonStyle === s.value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card style */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Product Card Style</p>
            <div className="grid grid-cols-3 gap-3">
              {CARD_STYLES.map(s => (
                <button key={s.value} onClick={() => setCardStyle(s.value)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    cardStyle === s.value ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:border-slate-300"
                  }`}>
                  <p className={`text-sm font-semibold ${cardStyle === s.value ? "text-blue-700" : "text-slate-800"}`}>{s.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Layout */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Product Layout</p>
            <div className="flex gap-3">
              {LAYOUTS.map(l => (
                <button key={l.value} onClick={() => setLayout(l.value)}
                  className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                    layout === l.value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}>
                  <HiViewGrid className="w-4 h-4" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{l.label}</p>
                    <p className="text-xs opacity-70">{l.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── Shop Description ─────────────────────────────────────────── */}
      <Section icon={HiAnnotation} title="Shop Description">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tagline</label>
            <input type="text" value={tagline} onChange={e => setTagline(e.target.value)} maxLength={80}
              placeholder="e.g. Fresh quality, delivered fast"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            <p className="text-xs text-slate-400 mt-1 text-right">{tagline.length}/80</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">About Your Shop</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={500} rows={4}
              placeholder="Tell customers about your shop…"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none" />
            <p className="text-xs text-slate-400 mt-1 text-right">{description.length}/500</p>
          </div>
        </div>
      </Section>

      {/* ── Contact ──────────────────────────────────────────────────── */}
      <Section icon={HiPhone} title="Contact">
        <div className="space-y-4">
          <Field icon={HiPhone} label="Phone"          type="tel"   placeholder="+91 98765 43210"       value={phone} onChange={setPhone} />
          <Field icon={HiMail}  label="Business Email" type="email" placeholder="shop@yourbusiness.com" value={email} onChange={setEmail} />
        </div>
      </Section>

      {/* Save */}
      <div className="flex justify-end pt-2">
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-60">
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-5 h-5 text-blue-500" />
        <h2 className="font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function ColorPicker({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <label className="cursor-pointer relative group">
        <div className="w-12 h-12 rounded-xl border-2 border-slate-200 group-hover:border-blue-400 transition-colors shadow-sm" style={{ backgroundColor: value }} />
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
      </label>
      <div className="text-center">
        <p className="text-xs font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400">{hint}</p>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, type, placeholder, value, onChange }: {
  icon: React.ElementType; label: string; type: string; placeholder: string; value: string; onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
      </div>
    </div>
  );
}
