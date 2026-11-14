"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaPhone, FaSearch, FaUser, FaUserCircle, FaSignOutAlt, FaBox } from "react-icons/fa";
import { useSession } from "@/lib/auth/client";
import { useAuthMutation } from "@/hooks/auth/useAuthMutation";

import { WishlistLink } from "./WishlistLink";
import { CartLink } from "./CartLink";
import type { Manager } from "@/hooks/useManager";
import { config } from "@/constants/config";

export const TopBar = ({ editProfileManager }: { editProfileManager: Manager }) => {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileSearch, setMobileSearch] = useState("");
  const [desktopSearch, setDesktopSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { signOut } = useAuthMutation();
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    if (showDropdown) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileSearch.trim()) {
      router.push(`/search?q=${encodeURIComponent(mobileSearch.trim())}`);
    } else {
      router.push("/search");
    }
  };

  const handleDesktopSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (desktopSearch.trim()) {
      router.push(`/search?q=${encodeURIComponent(desktopSearch.trim())}`);
    } else {
      router.push("/search");
    }
  };

  /* ── Shared account dropdown content ── */
  const AccountDropdown = () =>
    showDropdown ? (
      <div
        onMouseLeave={() => setShowDropdown(false)}
        className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
      >
        <div className="bg-gradient-to-r from-brand-navy to-brand-navy-dark px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <FaUserCircle className="text-brand-navy" size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">{session?.user?.name || "User"}</p>
              <p className="text-white/80 text-xs truncate">{session?.user?.email}</p>
            </div>
          </div>
        </div>
        <div className="py-2">
          <Link href="/profile" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-amber-50 transition-colors group">
            <FaUserCircle className="text-slate-400 group-hover:text-brand-gold transition-colors" size={18} />
            <span className="text-sm font-medium">My Profile</span>
          </Link>
          <Link href="/orders" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-amber-50 transition-colors group">
            <FaBox className="text-slate-400 group-hover:text-brand-gold transition-colors" size={18} />
            <span className="text-sm font-medium">My Orders</span>
          </Link>
          <div className="border-t border-slate-200 my-2" />
          <button
            onClick={() => { setShowDropdown(false); signOut.mutate(); }}
            disabled={signOut.isPending}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors group disabled:opacity-60"
          >
            <FaSignOutAlt className="text-red-400 group-hover:text-red-600 transition-colors" size={18} />
            <span className="text-sm font-medium">{signOut.isPending ? "Logging out…" : "Logout"}</span>
          </button>
        </div>
      </div>
    ) : null;

  return (
    <>
      {/* ════════════════════════════════════════
          MOBILE TOP BAR  (hidden on lg+)
          ════════════════════════════════════════ */}
      <div className="lg:hidden bg-white border-b border-slate-100 shadow-sm">
        {/* Row 1: Logo + Action Icons */}
        <div className="flex items-center justify-between px-3 py-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-white border border-slate-100">
              <Image src="/logo.jpeg" alt={config.appName} fill className="object-contain p-0.5" priority />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-brand-navy tracking-tight">{config.appName}</p>
              <p className="text-[9px] text-slate-400 leading-none">{config.appTagline}</p>
            </div>
          </Link>

          {/* Icons */}
          <div className="flex items-center gap-1">
            {/* Search icon (opens search page) */}
            <Link href="/search" className="p-2 text-slate-600 hover:text-brand-blue transition-colors" aria-label="Search">
              <FaSearch size={16} />
            </Link>

            {/* Account */}
            {!mounted || isPending ? (
              <div className="w-8 h-8 bg-slate-200 rounded-full animate-pulse" />
            ) : session?.user ? (
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setShowDropdown(!showDropdown)} className="p-2 text-slate-600 hover:text-brand-blue transition-colors" aria-label="Account">
                  <FaUser size={16} />
                </button>
                <AccountDropdown />
              </div>
            ) : (
              <Link href="/login" className="p-2 text-slate-600 hover:text-brand-blue transition-colors" aria-label="Sign in">
                <FaUser size={16} />
              </Link>
            )}

            {/* Wishlist */}
            <WishlistLink />

            {/* Cart */}
            <CartLink />
          </div>
        </div>

        {/* Row 2: Search Bar */}
        <form onSubmit={handleMobileSearch} className="px-3 pb-2">
          <div className="flex items-center bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
            <input
              type="search"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 px-3 py-2 focus:outline-none"
            />
            <button type="submit" className="bg-brand-blue hover:bg-brand-blue-light px-3 py-2 transition-colors" aria-label="Search">
              <FaSearch className="text-white" size={14} />
            </button>
          </div>
        </form>
      </div>

      {/* ════════════════════════════════════════
          DESKTOP TOP BAR  (hidden below lg) — Amazon-style
          ════════════════════════════════════════ */}
      <div className="hidden lg:block bg-brand-navy">
        {/* ── Main row ── */}
        <div className="max-w-[1500px] mx-auto px-4">
          <div className="flex items-center gap-2 h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0 mr-2 border border-transparent hover:border-white rounded px-1 py-1 transition-all">
              <div className="relative w-10 h-10 rounded overflow-hidden bg-white shrink-0">
                <Image src="/logo.jpeg" alt={config.appName} fill className="object-contain p-0.5" priority />
              </div>
              <div className="leading-tight">
                <p className="text-white font-extrabold text-base tracking-tight leading-none">{config.appName}</p>
                <p className="text-brand-gold text-[10px] leading-none mt-0.5">{config.appTagline}</p>
              </div>
            </Link>

            {/* Search bar */}
            <form onSubmit={handleDesktopSearch} className="flex flex-1 h-10 rounded-md overflow-hidden min-w-0">
              <select className="bg-slate-200 text-slate-700 text-xs px-2 border-r border-slate-300 outline-none cursor-pointer shrink-0">
                <option>All</option>
                <option>Mobiles</option>
                <option>Fashion</option>
                <option>Electronics</option>
                <option>Home</option>
                <option>Beauty</option>
                <option>Grocery</option>
              </select>
              <input
                type="search"
                value={desktopSearch}
                onChange={(e) => setDesktopSearch(e.target.value)}
                placeholder="Search products, brands and more…"
                className="flex-1 bg-white text-slate-800 text-sm px-3 outline-none min-w-0"
              />
              <button type="submit" className="bg-brand-gold hover:bg-brand-gold-light px-4 shrink-0 transition-colors" aria-label="Search">
                <FaSearch className="text-white" size={16} />
              </button>
            </form>

            {/* Account & Lists */}
            {!mounted || isPending ? (
              <div className="w-28 h-10 bg-white/10 rounded animate-pulse shrink-0" />
            ) : session?.user ? (
              <div className="relative shrink-0" ref={dropdownRef}>
                <button
                  onMouseEnter={() => setShowDropdown(true)}
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex flex-col text-white hover:text-brand-gold border border-transparent hover:border-white rounded px-2 py-1 transition-all text-left leading-tight whitespace-nowrap"
                >
                  <span className="text-[11px]">Hello, {session.user.name?.split(" ")[0] || "User"}</span>
                  <span className="text-sm font-bold">Account &amp; Lists ▾</span>
                </button>
                <AccountDropdown />
              </div>
            ) : (
              <Link
                href="/login"
                className="flex flex-col text-white hover:text-brand-gold border border-transparent hover:border-white rounded px-2 py-1 transition-all shrink-0 leading-tight whitespace-nowrap"
              >
                <span className="text-[11px]">Hello, sign in</span>
                <span className="text-sm font-bold">Account &amp; Lists ▾</span>
              </Link>
            )}

            {/* Returns & Orders */}
            <Link
              href="/orders"
              className="flex flex-col text-white hover:text-brand-gold border border-transparent hover:border-white rounded px-2 py-1 transition-all shrink-0 leading-tight whitespace-nowrap"
            >
              <span className="text-[11px]">Returns</span>
              <span className="text-sm font-bold">&amp; Orders</span>
            </Link>

            {/* Wishlist */}
            <div className="flex flex-col items-center text-white hover:text-brand-gold border border-transparent hover:border-white rounded px-2 py-1 transition-all shrink-0 cursor-pointer">
              <WishlistLink />
              <span className="text-[10px] font-bold mt-0.5">Wishlist</span>
            </div>

            {/* Cart */}
            <div className="flex flex-col items-center text-white hover:text-brand-gold border border-transparent hover:border-white rounded px-2 py-1 transition-all shrink-0 cursor-pointer">
              <CartLink />
              <span className="text-[10px] font-bold mt-0.5">Cart</span>
            </div>

          </div>
        </div>

        {/* ── Secondary bar: Blog, Gallery, Phone ── */}
        <div className="bg-brand-navy-dark border-t border-white/10">
          <div className="max-w-[1500px] mx-auto px-4">
            <div className="flex items-center gap-6 h-9 text-sm">
              <Link href="/search" className="text-white/90 hover:text-brand-gold transition-colors">All Products</Link>
              <Link href="/blogs" className="text-white/90 hover:text-brand-gold transition-colors">Blog</Link>
              <Link href="/Gallery" className="text-white/90 hover:text-brand-gold transition-colors">Gallery</Link>
              <Link
                href={`tel:${config.contact.phone.replace(/\s/g, "")}`}
                className="ml-auto flex items-center gap-1.5 text-white/90 hover:text-brand-gold transition-colors"
              >
                <FaPhone size={12} />
                <span>{config.contact.phone}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
