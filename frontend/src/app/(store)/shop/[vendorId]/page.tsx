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

  const themeColor   = s.themeColor   || "#0D1B3E";
  const bgColor      = s.bgColor      || "#F8FAFC";
  const accentColor  = s.accentColor  || "#F59E0B";
  const buttonStyle  = s.buttonStyle  || "rounded";
  const layout       = s.layout       || "grid";
  const tagline      = s.tagline      || "";
  const description  = s.description  || "";
  const phone        = s.phone        || "";
  const contactEmail = s.contactEmail || "";
  const logoUrl      = s.logo         || "";
  const bannerUrl    = s.banner       || "";

  const btnRadius = buttonStyle === "pill" ? "9999px" : buttonStyle === "sharp" ? "0" : "8px";
  const joinedYear = vendor.joinedAt ? new Date(vendor.joinedAt).getFullYear() : null;
  const initial = (vendor.businessName || vendor.name || "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: bgColor }}>

      {/* Banner image */}
      {bannerUrl && (
        <div className="w-full h-40 sm:h-52 overflow-hidden relative" style={{ background: themeColor }}>
          <Image src={bannerUrl} alt="Shop banner" fill className="object-cover" />
          <div className="absolute inset-0" style={{ background: `${themeColor}66` }} />
        </div>
      )}

      {/* Hero */}
      <section style={{ background: themeColor }}>
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-wrap">

          {/* Logo / avatar */}
          <div className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center text-2xl font-bold shadow-sm"
            style={{ border: `2px solid ${accentColor}88`, background: `${themeColor}cc`, color: accentColor }}>
            {logoUrl ? (
              <Image src={logoUrl} alt={vendor.businessName} width={64} height={64} className="w-full h-full object-cover" />
            ) : vendor.avatar ? (
              <Image src={vendor.avatar} alt={vendor.businessName} width={64} height={64} className="w-full h-full object-cover" />
            ) : initial}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-white mb-0.5">{vendor.businessName}</h1>
            {tagline && <p className="text-sm mb-1" style={{ color: `${accentColor}cc` }}>{tagline}</p>}
            <p className="text-xs text-white/60">
              Sold by {vendor.name}{joinedYear && ` · Since ${joinedYear}`}
            </p>
          </div>

          {/* Product count */}
          <div className="text-center">
            <div className="text-xl font-bold text-white tabular-nums">{productCount}</div>
            <div className="text-xs uppercase tracking-wider text-white/60">Products</div>
          </div>
        </div>

        {description && (
          <div className="border-t border-white/10 max-w-5xl mx-auto px-6 py-3 text-sm text-white/70">{description}</div>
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

            <div
              className={layout === "list" ? "flex flex-col gap-3" : "grid gap-4"}
              style={layout === "grid" ? { gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))" } : {}}
            >
              {products.map((product: any) => {
                const price     = Number(product.price)        || 0;
                const cutPrice  = Number(product.cuttedPrice)  || 0;
                const rating    = Number(product.ratings)      || 0;
                const reviews   = Number(product.numOfReviews) || 0;
                const discount  = cutPrice > price ? Math.round((1 - price / cutPrice) * 100) : 0;
                const stars     = Math.min(Math.max(Math.round(rating), 0), 5);

                return (
                  <Link key={product.id} href={`/product/${product.id}`}
                    className="group block" style={{ color: "inherit", textDecoration: "none" }}>
                    <div
                      className={`bg-white overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${
                        layout === "list" ? "flex gap-4 rounded-xl p-3" : "rounded-xl"
                      }`}
                      style={{ border: "1px solid #E2E8F0" }}
                    >
                      {/* Image */}
                      <div
                        className={`relative overflow-hidden bg-slate-100 flex-shrink-0 ${
                          layout === "list" ? "w-20 h-20 rounded-lg" : ""
                        }`}
                        style={layout === "grid" ? { aspectRatio: "1/1" } : {}}
                      >
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 z-10 text-white text-xs font-bold px-1.5 py-0.5 rounded"
                            style={{ background: "#EF4444" }}>
                            -{discount}%
                          </span>
                        )}
                        <Image
                          src={product.img || "/placeholder.jpg"}
                          alt={product.name || "Product"}
                          width={300} height={300}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() => {}}
                        />
                      </div>

                      {/* Body */}
                      <div className={layout === "list" ? "flex-1 min-w-0 flex items-center gap-4" : "p-3"}>
                        <div className={layout === "list" ? "flex-1 min-w-0" : ""}>
                          {product.categoryName && (
                            <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
                              {product.categoryName}
                            </div>
                          )}
                          <div className="text-sm font-semibold leading-snug mb-1 line-clamp-2 text-slate-800">
                            {product.name || "Unnamed product"}
                          </div>
                          {stars > 0 && (
                            <div className="text-xs text-slate-400 mb-1">
                              <span style={{ color: accentColor }}>
                                {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                              </span>
                              {" "}{rating.toFixed(1)} ({reviews})
                            </div>
                          )}
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-bold text-slate-900 tabular-nums">
                              ₹{price.toLocaleString("en-IN")}
                            </span>
                            {cutPrice > price && (
                              <span className="text-xs text-slate-400 line-through tabular-nums">
                                ₹{cutPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div
                          className={`text-center text-xs font-semibold py-2 ${
                            layout === "list" ? "px-4 flex-shrink-0" : "w-full mt-2"
                          }`}
                          style={{
                            background: `${accentColor}18`,
                            color: accentColor,
                            borderRadius: btnRadius,
                            border: `1px solid ${accentColor}40`,
                          }}
                        >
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

      {/* Contact */}
      {(phone || contactEmail) && (
        <div className="max-w-5xl mx-auto px-6 pb-4 flex flex-wrap gap-6 text-sm text-slate-500 border-t border-slate-200 pt-4">
          {phone        && <span>📞 {phone}</span>}
          {contactEmail && <span>✉️ {contactEmail}</span>}
        </div>
      )}

      {/* Footer */}
      <footer className="text-center text-xs py-4 px-6 border-t border-slate-100 text-slate-400">
        Shop by <strong className="text-slate-600">{vendor.businessName}</strong> · Powered by{" "}
        <Link href="/" style={{ color: accentColor }}>V2Cart</Link>
      </footer>
    </div>
  );
}
