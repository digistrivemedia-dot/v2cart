"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth/client";
import { toast } from "sonner";
import {
  HiPhotograph,
  HiColorSwatch,
  HiAnnotation,
  HiGlobe,
  HiPhone,
  HiMail,
  HiExternalLink,
} from "react-icons/hi";

export default function VendorShopSettings() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const vendorId = user?.id || user?._id || "";

  const [banner, setBanner] = useState<string>("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [themeColor, setThemeColor] = useState("#0D1B3E");

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setBanner(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    // Backend save will be wired up later
    toast.success("Shop settings saved! (preview only — sync coming soon)");
  };

  const shopUrl = vendorId ? `/shop/${vendorId}` : null;

  return (
    <div className="space-y-6 max-w-2xl">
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

      {/* Banner */}
      <Section icon={HiPhotograph} title="Shop Banner">
        <div className="space-y-3">
          {banner ? (
            <div className="relative rounded-xl overflow-hidden h-36 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={banner} alt="Banner preview" className="w-full h-full object-cover" />
              <button
                onClick={() => setBanner("")}
                className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
              <HiPhotograph className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm font-medium text-slate-600">Upload banner image</span>
              <span className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB · 1200×300 recommended</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleBannerChange} />
            </label>
          )}
        </div>
      </Section>

      {/* Theme colour */}
      <Section icon={HiColorSwatch} title="Theme Colour">
        <div className="flex items-center gap-4">
          <input
            type="color"
            value={themeColor}
            onChange={(e) => setThemeColor(e.target.value)}
            className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer p-1"
          />
          <div>
            <p className="text-sm font-medium text-slate-700">{themeColor.toUpperCase()}</p>
            <p className="text-xs text-slate-400">Used for your shop header background</p>
          </div>
          <div
            className="ml-auto h-10 w-24 rounded-lg flex items-center justify-center text-white text-xs font-semibold"
            style={{ backgroundColor: themeColor }}
          >
            Preview
          </div>
        </div>
      </Section>

      {/* Tagline & description */}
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

      {/* Contact & links */}
      <Section icon={HiGlobe} title="Contact & Links">
        <div className="space-y-4">
          <Field
            icon={HiGlobe}
            label="Website"
            type="url"
            placeholder="https://yourwebsite.com"
            value={website}
            onChange={setWebsite}
          />
          <Field
            icon={HiPhone}
            label="Phone"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={setPhone}
          />
          <Field
            icon={HiMail}
            label="Business Email"
            type="email"
            placeholder="shop@yourbusiness.com"
            value={email}
            onChange={setEmail}
          />
        </div>
      </Section>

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

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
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

function Field({
  icon: Icon,
  label,
  type,
  placeholder,
  value,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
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
