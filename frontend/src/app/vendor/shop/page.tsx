"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth/client";
import { toast } from "sonner";
import {
  HiPhotograph,
  HiColorSwatch,
  HiAnnotation,
  HiPhone,
  HiMail,
  HiExternalLink,
  HiViewGrid,
  HiSparkles,
  HiLightningBolt,
} from "react-icons/hi";

type ButtonStyle = "rounded" | "sharp" | "pill";
type CardStyle = "standard" | "minimal" | "bordered";
type Layout = "grid" | "list";

const BUTTON_STYLES: { value: ButtonStyle; label: string; preview: string }[] = [
  { value: "rounded", label: "Rounded",  preview: "rounded-lg" },
  { value: "sharp",   label: "Sharp",    preview: "rounded-none" },
  { value: "pill",    label: "Pill",     preview: "rounded-full" },
];

const CARD_STYLES: { value: CardStyle; label: string; desc: string }[] = [
  { value: "standard", label: "Standard", desc: "Shadow + border" },
  { value: "minimal",  label: "Minimal",  desc: "Clean, no border" },
  { value: "bordered", label: "Bordered", desc: "Bold outline" },
];

const LAYOUTS: { value: Layout; label: string; desc: string }[] = [
  { value: "grid", label: "Grid",  desc: "Product tiles" },
  { value: "list", label: "List",  desc: "Stacked rows" },
];

export default function VendorShopSettings() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const vendorId = user?.id || user?._id || "";

  // Images
  const [logo,   setLogo]   = useState<string>("");
  const [banner, setBanner] = useState<string>("");

  // Appearance
  const [themeColor, setThemeColor]   = useState("#0D1B3E");
  const [bgColor,    setBgColor]      = useState("#F8FAFC");
  const [accentColor, setAccentColor] = useState("#F59E0B");
  const [buttonStyle, setButtonStyle] = useState<ButtonStyle>("rounded");
  const [cardStyle,   setCardStyle]   = useState<CardStyle>("standard");
  const [layout,      setLayout]      = useState<Layout>("grid");

  // Content
  const [tagline,     setTagline]     = useState("");
  const [description, setDescription] = useState("");
  const [phone,       setPhone]       = useState("");
  const [email,       setEmail]       = useState("");

  // AI Designer
  const [aiPrompt,    setAiPrompt]    = useState("");
  const [aiThinking,  setAiThinking]  = useState(false);
  const [showCost,    setShowCost]    = useState(false);

  const handleImageUpload = (
    setter: (v: string) => void,
    maxMB = 5
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxMB * 1024 * 1024) {
      toast.error(`Image must be under ${maxMB}MB`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setter(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    toast.success("Shop settings saved! (preview only — sync coming soon)");
  };

  const shopUrl = vendorId ? `/shop/${vendorId}` : null;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Shop</h1>
          <p className="text-slate-600 mt-1">Customize how your shop looks to customers</p>
        </div>
        {shopUrl && (
          <a
            href={shopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium"
          >
            <HiExternalLink className="w-4 h-4" />
            View Shop
          </a>
        )}
      </div>

      {/* Logo + Banner */}
      <Section icon={HiPhotograph} title="Logo & Banner">
        <div className="space-y-5">
          {/* Logo */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Shop Logo</p>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl text-slate-300">🏪</span>
                )}
              </div>
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer text-sm font-medium text-slate-700 transition-colors">
                  <HiPhotograph className="w-4 h-4" />
                  {logo ? "Change Logo" : "Upload Logo"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload(setLogo, 2)} />
                </label>
                {logo && (
                  <button onClick={() => setLogo("")} className="block text-xs text-red-500 hover:text-red-600">
                    Remove
                  </button>
                )}
                <p className="text-xs text-slate-400">PNG, JPG up to 2MB · Square image recommended</p>
              </div>
            </div>
          </div>

          {/* Banner */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Shop Banner</p>
            {banner ? (
              <div className="relative rounded-xl overflow-hidden h-32 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={banner} alt="Banner" className="w-full h-full object-cover" />
                <button
                  onClick={() => setBanner("")}
                  className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-32 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <HiPhotograph className="w-7 h-7 text-slate-400 mb-1" />
                <span className="text-sm font-medium text-slate-600">Upload banner image</span>
                <span className="text-xs text-slate-400 mt-0.5">PNG, JPG up to 5MB · 1200×300 recommended</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload(setBanner, 5)} />
              </label>
            )}
          </div>
        </div>
      </Section>

      {/* Appearance */}
      <Section icon={HiColorSwatch} title="Appearance">
        <div className="space-y-6">
          {/* Colours row */}
          <div className="grid grid-cols-3 gap-4">
            <ColorPicker
              label="Header Color"
              hint="Top bar & title"
              value={themeColor}
              onChange={setThemeColor}
            />
            <ColorPicker
              label="Page Background"
              hint="Page background"
              value={bgColor}
              onChange={setBgColor}
            />
            <ColorPicker
              label="Accent Color"
              hint="Buttons & links"
              value={accentColor}
              onChange={setAccentColor}
            />
          </div>

          {/* Live colour preview strip */}
          <div className="rounded-xl overflow-hidden border border-slate-200 text-xs">
            <div
              className="px-4 py-3 font-semibold text-white"
              style={{ backgroundColor: themeColor }}
            >
              Shop Header
            </div>
            <div
              className="px-4 py-4 flex items-center gap-3"
              style={{ backgroundColor: bgColor }}
            >
              <span className="text-slate-600">Sample product card</span>
              <button
                className="px-3 py-1.5 text-white font-medium text-xs"
                style={{
                  backgroundColor: accentColor,
                  borderRadius:
                    buttonStyle === "pill" ? "9999px"
                    : buttonStyle === "sharp" ? "0"
                    : "8px",
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* Button style */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Button Style</p>
            <div className="flex gap-3">
              {BUTTON_STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setButtonStyle(s.value)}
                  className={`flex-1 py-2 text-sm font-medium border transition-colors ${s.preview} ${
                    buttonStyle === s.value
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card style */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Product Card Style</p>
            <div className="grid grid-cols-3 gap-3">
              {CARD_STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setCardStyle(s.value)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    cardStyle === s.value
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <p className={`text-sm font-semibold ${cardStyle === s.value ? "text-blue-700" : "text-slate-800"}`}>
                    {s.label}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Layout */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Product Layout</p>
            <div className="flex gap-3">
              {LAYOUTS.map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLayout(l.value)}
                  className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                    layout === l.value
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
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

      {/* Description */}
      <Section icon={HiAnnotation} title="Shop Description">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={80}
              placeholder="e.g. Fresh quality, delivered fast"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <p className="text-xs text-slate-400 mt-1 text-right">{tagline.length}/80</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">About Your Shop</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Tell customers about your shop, what you sell, and why they should buy from you…"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
            />
            <p className="text-xs text-slate-400 mt-1 text-right">{description.length}/500</p>
          </div>
        </div>
      </Section>

      {/* Contact */}
      <Section icon={HiPhone} title="Contact">
        <div className="space-y-4">
          <Field icon={HiPhone} label="Phone" type="tel" placeholder="+91 98765 43210" value={phone} onChange={setPhone} />
          <Field icon={HiMail}  label="Business Email" type="email" placeholder="shop@yourbusiness.com" value={email} onChange={setEmail} />
        </div>
      </Section>

      {/* AI Shop Designer */}
      <div className="relative rounded-xl p-px overflow-hidden" style={{ background: "linear-gradient(135deg,#7C3AED44,#3B82F644,#7C3AED22)" }}>
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border"
              style={{ background: "linear-gradient(135deg,#7C3AED15,#3B82F615)", borderColor: "#7C3AED30", color: "#7C3AED" }}>
              <HiSparkles className="w-3 h-3" /> AI Shop Designer
            </span>
          </div>
          <h2 className="font-bold text-slate-900 text-lg mt-2 mb-1">Generate your shop with AI</h2>
          <p className="text-sm text-slate-500 mb-4 leading-relaxed">
            Describe the vibe you want. AI reads your brand colors, logo, and tagline, then builds a fully custom design — unique to you. Each generation is paid per use.
          </p>

          <label className="block text-sm font-medium text-slate-700 mb-1">How do you want your shop to appear?</label>
          <textarea
            value={aiPrompt}
            onChange={e => setAiPrompt(e.target.value.slice(0, 500))}
            rows={4}
            placeholder="e.g. Bold and premium with a dark background, gold accents — like a luxury spice brand. Show products in a large grid with a cinematic banner at the top.&#10;&#10;Or: Clean and minimal, white background, let product photos do the talking. Use my accent color only for buttons."
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 text-sm resize-none leading-relaxed"
            style={{ focusRingColor: "#7C3AED" } as any}
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1 mb-4">
            <span>Be specific — mention mood, layout, fonts, sections</span>
            <span>{aiPrompt.length}/500</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => {
                if (!aiPrompt.trim()) { toast.error("Describe your shop first"); return; }
                setAiThinking(true);
                setTimeout(() => { setAiThinking(false); setShowCost(true); }, 1800);
              }}
              disabled={aiThinking}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#7C3AED,#3B82F6)" }}
            >
              {aiThinking ? (
                <>
                  <span className="flex gap-1">
                    {[0,1,2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </span>
                  Analysing…
                </>
              ) : (
                <><HiSparkles className="w-4 h-4" /> Generate Shop</>
              )}
            </button>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              🔒 Cost shown before payment
            </span>
          </div>
        </div>
      </div>

      {/* Cost estimate modal */}
      {showCost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,.5)", backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full">
            <h3 className="text-xl font-bold text-slate-900 mb-1">Confirm Generation</h3>
            <p className="text-sm text-slate-500 mb-5">Review the cost before we generate your shop design.</p>

            <div className="bg-slate-50 rounded-xl p-4 space-y-2 mb-4">
              {[
                ["Prompt tokens",      "~890"],
                ["Output tokens",      "~1,520"],
                ["Platform markup",    "30%"],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-800">{val}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-semibold text-slate-800">Total</span>
                <span className="text-lg font-bold text-blue-600">₹14</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Your shop updates instantly after payment. You can regenerate any time — each is a fresh design built from your inputs.
            </p>

            <button
              onClick={() => {
                setShowCost(false);
                toast.success("Payment flow coming soon — Razorpay integration in progress!");
              }}
              className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 mb-2 transition-opacity hover:opacity-90"
              style={{ background: "#0F172A" }}
            >
              <HiLightningBolt className="w-4 h-4" />
              Pay ₹14 with
              <span className="bg-[#072654] text-white text-xs font-bold px-2 py-0.5 rounded">Razorpay</span>
            </button>
            <button
              onClick={() => setShowCost(false)}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-500 text-sm hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Save */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleSave}
          className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors"
        >
          Save Changes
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
        <div
          className="w-12 h-12 rounded-xl border-2 border-slate-200 group-hover:border-blue-400 transition-colors shadow-sm"
          style={{ backgroundColor: value }}
        />
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
      </label>
      <div className="text-center">
        <p className="text-xs font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400">{hint}</p>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, type, placeholder, value, onChange }: { icon: React.ElementType; label: string; type: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>
    </div>
  );
}
