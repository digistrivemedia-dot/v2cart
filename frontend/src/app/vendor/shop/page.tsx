"use client";

import { useEffect, useState } from "react";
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

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

type ButtonStyle = "rounded" | "sharp" | "pill";
type CardStyle   = "standard" | "minimal" | "bordered";
type Layout      = "grid" | "list";

const BUTTON_STYLES: { value: ButtonStyle; label: string; cls: string }[] = [
  { value: "rounded", label: "Rounded",  cls: "rounded-lg" },
  { value: "sharp",   label: "Sharp",    cls: "rounded-none" },
  { value: "pill",    label: "Pill",     cls: "rounded-full" },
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
  const user    = session?.user as any;
  const userId  = user?.id || user?._id || "";

  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);

  // Appearance
  const [themeColor,   setThemeColor]   = useState("#0D1B3E");
  const [bgColor,      setBgColor]      = useState("#F8FAFC");
  const [accentColor,  setAccentColor]  = useState("#F59E0B");
  const [buttonStyle,  setButtonStyle]  = useState<ButtonStyle>("rounded");
  const [cardStyle,    setCardStyle]    = useState<CardStyle>("standard");
  const [layout,       setLayout]       = useState<Layout>("grid");

  // Content
  const [tagline,      setTagline]      = useState("");
  const [description,  setDescription]  = useState("");
  const [phone,        setPhone]        = useState("");
  const [email,        setEmail]        = useState("");

  // AI Designer
  const [aiPrompt,   setAiPrompt]   = useState("");
  const [aiThinking, setAiThinking] = useState(false);
  const [showCost,   setShowCost]   = useState(false);

  // Load saved settings on mount
  useEffect(() => {
    if (!userId) return;
    fetch(`${API}/vendor/shop-settings`, { credentials: "include" })
      .then(r => r.json())
      .then(({ shopSettings: s }) => {
        if (!s) return;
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
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/vendor/shop-settings`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeColor, bgColor, accentColor, buttonStyle, cardStyle, layout, tagline, description, phone, contactEmail: email }),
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

  if (loading) return (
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

      {/* Appearance */}
      <Section icon={HiColorSwatch} title="Appearance">
        <div className="space-y-6">
          {/* Colour pickers */}
          <div className="grid grid-cols-3 gap-4">
            <ColorPicker label="Header Color"    hint="Top bar & title"   value={themeColor}  onChange={setThemeColor} />
            <ColorPicker label="Page Background" hint="Page background"   value={bgColor}     onChange={setBgColor} />
            <ColorPicker label="Accent Color"    hint="Buttons & links"   value={accentColor} onChange={setAccentColor} />
          </div>

          {/* Live preview */}
          <div className="rounded-xl overflow-hidden border border-slate-200 text-xs">
            <div className="px-4 py-3 font-semibold text-white" style={{ backgroundColor: themeColor }}>
              Shop Header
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

      {/* Description */}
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

      {/* Contact */}
      <Section icon={HiPhone} title="Contact">
        <div className="space-y-4">
          <Field icon={HiPhone} label="Phone"          type="tel"   placeholder="+91 98765 43210"       value={phone} onChange={setPhone} />
          <Field icon={HiMail}  label="Business Email" type="email" placeholder="shop@yourbusiness.com" value={email} onChange={setEmail} />
        </div>
      </Section>

      {/* AI Designer */}
      <div className="relative rounded-xl p-px overflow-hidden" style={{ background: "linear-gradient(135deg,#7C3AED44,#3B82F644,#7C3AED22)" }}>
        <div className="bg-white rounded-xl p-6">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border mb-2"
            style={{ background: "linear-gradient(135deg,#7C3AED15,#3B82F615)", borderColor: "#7C3AED30", color: "#7C3AED" }}>
            <HiSparkles className="w-3 h-3" /> AI Shop Designer
          </span>
          <h2 className="font-bold text-slate-900 text-lg mb-1">Generate your shop with AI</h2>
          <p className="text-sm text-slate-500 mb-4 leading-relaxed">
            Describe the vibe you want. AI reads your saved settings and builds a fully custom design. Each generation is paid per use.
          </p>
          <label className="block text-sm font-medium text-slate-700 mb-1">How do you want your shop to appear?</label>
          <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value.slice(0, 500))} rows={4}
            placeholder="e.g. Bold and premium with a dark background and gold accents — like a luxury brand…"
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 text-sm resize-none leading-relaxed" />
          <div className="flex justify-between text-xs text-slate-400 mt-1 mb-4">
            <span>Be specific — mention mood, layout, fonts</span>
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
              style={{ background: "linear-gradient(135deg,#7C3AED,#3B82F6)" }}>
              {aiThinking ? (
                <><span className="flex gap-1">{[0,1,2].map(i=><span key={i} className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" style={{animationDelay:`${i*.15}s`}}/>)}</span>Analysing…</>
              ) : <><HiSparkles className="w-4 h-4"/>Generate Shop</>}
            </button>
            <span className="text-xs text-slate-400">🔒 Cost shown before payment</span>
          </div>
        </div>
      </div>

      {/* Cost modal */}
      {showCost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,.5)", backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full">
            <h3 className="text-xl font-bold text-slate-900 mb-1">Confirm Generation</h3>
            <p className="text-sm text-slate-500 mb-5">Review the cost before we generate your shop design.</p>
            <div className="bg-slate-50 rounded-xl p-4 space-y-2 mb-4">
              {[["Prompt tokens","~890"],["Output tokens","~1,520"],["Platform markup","30%"]].map(([l,v])=>(
                <div key={l} className="flex justify-between text-sm"><span className="text-slate-500">{l}</span><span className="font-semibold text-slate-800">{v}</span></div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-semibold text-slate-800">Total</span>
                <span className="text-lg font-bold text-blue-600">₹14</span>
              </div>
            </div>
            <button onClick={() => { setShowCost(false); toast.success("Razorpay integration coming soon!"); }}
              className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 mb-2 hover:opacity-90 transition-opacity"
              style={{ background: "#0F172A" }}>
              <HiLightningBolt className="w-4 h-4"/>Pay ₹14 with <span className="bg-[#072654] text-white text-xs font-bold px-2 py-0.5 rounded">Razorpay</span>
            </button>
            <button onClick={() => setShowCost(false)} className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-500 text-sm hover:bg-slate-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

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

function Field({ icon: Icon, label, type, placeholder, value, onChange }: { icon: React.ElementType; label: string; type: string; placeholder: string; value: string; onChange: (v: string) => void }) {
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
