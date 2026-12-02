import { getVendorShop } from "@/app/actions";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

type PageProps = { params: Promise<{ vendorId: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { vendorId } = await params;
  const data = await getVendorShop(vendorId);
  if (!data) return { title: "Shop | V2Cart" };
  return {
    title: `${data.vendor.businessName} | V2Cart`,
    description: `Shop products from ${data.vendor.businessName} on V2Cart.`,
  };
}

export default async function VendorShopPage({ params }: PageProps) {
  const { vendorId } = await params;
  const data = await getVendorShop(vendorId);
  if (!data) return notFound();

  const { vendor, products, productCount } = data;
  const s = (vendor as any).shopSettings || {};

  // Apply saved settings or fall back to defaults
  const themeColor  = s.themeColor  || "#0D1B3E";
  const bgColor     = s.bgColor     || "#F8FAFC";
  const accentColor = s.accentColor || "#F59E0B";
  const buttonStyle = s.buttonStyle || "rounded";
  const layout      = s.layout      || "grid";
  const tagline     = s.tagline     || "";
  const description = s.description || "";
  const phone       = s.phone       || "";
  const contactEmail = s.contactEmail || "";

  const btnRadius = buttonStyle === "pill" ? "9999px" : buttonStyle === "sharp" ? "0" : "8px";

  const joinedYear = vendor.joinedAt ? new Date(vendor.joinedAt).getFullYear() : null;
  const initial = (vendor.businessName || vendor.name || "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: bgColor, color: "#1E293B" }}>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: themeColor }}>
        <div className="relative max-w-5xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center gap-6 flex-wrap">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center text-2xl font-bold"
            style={{ border: `2px solid ${accentColor}`, background: `${themeColor}cc`, color: accentColor }}>
            {vendor.avatar
              ? <Image src={vendor.avatar} alt={vendor.businessName} width={64} height={64} className="w-full h-full object-cover" />
              : initial}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-1 text-white">{vendor.businessName}</h1>
            {tagline && <p className="text-sm mb-1" style={{ color: `${accentColor}cc` }}>{tagline}</p>}
            <p className="text-xs text-white/60">
              Sold by {vendor.name}{joinedYear && ` · Since ${joinedYear}`}
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-xl font-bold tabular-nums text-white">{productCount}</div>
              <div className="text-xs uppercase tracking-wider mt-0.5 text-white/60">Products</div>
            </div>
          </div>
        </div>

        {/* Tagline / description strip */}
        {description && (
          <div className="border-t border-white/10 px-6 py-3 max-w-5xl mx-auto text-sm text-white/70">{description}</div>
        )}
      </section>

      {/* Products */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {products.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-lg font-semibold mb-1">No products available yet.</p>
            <p className="text-sm">Check back soon.</p>
          </div>
        ) : (
          <>
            <p className="text-sm mb-5 text-slate-500">
              Showing <strong className="text-slate-700">{productCount}</strong> product{productCount !== 1 ? "s" : ""}
            </p>

            {/* Grid or list */}
            <div className={layout === "list" ? "flex flex-col gap-3" : "grid gap-4"}
              style={layout === "grid" ? { gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))" } : {}}>
              {products.map((product: any) => {
                const discount = product.cuttedPrice && product.cuttedPrice > product.price
                  ? Math.round((1 - product.price / product.cuttedPrice) * 100) : 0;
                const stars = product.ratings > 0 ? Math.round(Math.min(Math.max(product.ratings, 0), 5)) : 0;

                return (
                  <Link key={product.id} href={`/product/${product.id}`} className="group block" style={{ color: "inherit", textDecoration: "none" }}>
                    <div className={`overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md bg-white ${
                      layout === "list" ? "flex gap-4 rounded-xl p-3" : "rounded-xl"
                    }`} style={{ border: "1px solid #E2E8F0" }}>

                      {/* Image */}
                      <div className={`relative overflow-hidden flex-shrink-0 bg-slate-100 ${layout === "list" ? "w-20 h-20 rounded-lg" : ""}`}
                        style={layout === "grid" ? { aspectRatio: "1/1" } : {}}>
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 z-10 text-white text-xs font-bold px-1.5 py-0.5 rounded"
                            style={{ background: "#EF4444" }}>-{discount}%</span>
                        )}
                        <Image src={product.img || "/placeholder.jpg"} alt={product.name}
                          width={300} height={300}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      </div>

                      {/* Body */}
                      <div className={layout === "list" ? "flex-1 min-w-0 flex items-center gap-4" : "p-3"}>
                        <div className={layout === "list" ? "flex-1 min-w-0" : ""}>
                          {product.categoryName && (
                            <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
                              {product.categoryName}
                            </div>
                          )}
                          <div className="text-sm font-semibold leading-snug mb-1 line-clamp-2 text-slate-800">{product.name}</div>
                          {stars > 0 && (
                            <div className="text-xs text-slate-400 mb-1">
                              <span style={{ color: accentColor }}>{"★".repeat(stars)}{"☆".repeat(5 - stars)}</span>
                              {" "}{product.ratings} ({product.numOfReviews || 0})
                            </div>
                          )}
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-bold text-slate-900 tabular-nums">
                              ₹{(product.price || 0).toLocaleString("en-IN")}
                            </span>
                            {product.cuttedPrice && product.cuttedPrice > product.price && (
                              <span className="text-xs text-slate-400 line-through tabular-nums">
                                ₹{product.cuttedPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className={`text-center text-xs font-semibold py-2 ${layout === "list" ? "px-4 flex-shrink-0" : "w-full mt-2"}`}
                          style={{ background: `${accentColor}18`, color: accentColor, borderRadius: btnRadius, border: `1px solid ${accentColor}40` }}>
                          View Product
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Contact & Footer */}
      {(phone || contactEmail) && (
        <div className="max-w-5xl mx-auto px-6 pb-4 flex flex-wrap gap-4 text-sm text-slate-500">
          {phone        && <span>📞 {phone}</span>}
          {contactEmail && <span>✉️ {contactEmail}</span>}
        </div>
      )}
      <footer className="text-center text-xs py-4 px-6 border-t border-slate-100 text-slate-400">
        Shop by <strong className="text-slate-600">{vendor.businessName}</strong> · Powered by{" "}
        <Link href="/" style={{ color: accentColor }}>V2Cart</Link>
      </footer>
    </div>
  );
}
