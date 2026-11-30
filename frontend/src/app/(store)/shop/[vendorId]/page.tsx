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
  const joinedYear = vendor.joinedAt ? new Date(vendor.joinedAt).getFullYear() : null;
  const initial = (vendor.businessName || vendor.name || "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: "#09111F", color: "#EDF0F7" }}>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(180deg,#0D1B3E 0%,#071226 100%)", borderBottom: "1px solid #1E2F50" }}>
        <div className="absolute inset-0" style={{ opacity: 0.05, backgroundImage: "radial-gradient(circle,#D4A842 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 55% 70% at 75% 50%,rgba(212,168,66,.1) 0%,transparent 70%)" }} />

        <div className="relative max-w-5xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-start sm:items-center gap-6 flex-wrap">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center text-3xl font-bold"
            style={{ border: "2px solid #D4A842", background: "#142348", color: "#D4A842" }}>
            {vendor.avatar
              ? <Image src={vendor.avatar} alt={vendor.businessName} width={80} height={80} className="w-full h-full object-cover" />
              : initial}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold tracking-widest uppercase" style={{ color: "#D4A842" }}>
              <span className="inline-block w-5 h-px" style={{ background: "#D4A842" }} />
              Official Store
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-1">{vendor.businessName}</h1>
            <p className="text-sm" style={{ color: "#A0AECB" }}>
              Sold by <strong style={{ color: "#EDF0F7" }}>{vendor.name}</strong>
              {joinedYear && <> · Seller since {joinedYear}</>}
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold tabular-nums" style={{ color: "#D4A842" }}>{productCount}</div>
              <div className="text-xs uppercase tracking-wider mt-0.5" style={{ color: "#A0AECB" }}>Products</div>
            </div>
            {joinedYear && (
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: "#D4A842" }}>{joinedYear}</div>
                <div className="text-xs uppercase tracking-wider mt-0.5" style={{ color: "#A0AECB" }}>Est.</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Products */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {products.length === 0 ? (
          <div className="text-center py-20" style={{ color: "#A0AECB" }}>
            <p className="text-lg font-semibold mb-1">No products available yet.</p>
            <p className="text-sm">Check back soon.</p>
          </div>
        ) : (
          <>
            <p className="text-sm mb-5" style={{ color: "#A0AECB" }}>
              Showing <strong style={{ color: "#EDF0F7" }}>{productCount}</strong> product{productCount !== 1 ? "s" : ""}
            </p>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))" }}>
              {products.map((product: any) => {
                const discount = product.cuttedPrice && product.cuttedPrice > product.price
                  ? Math.round((1 - product.price / product.cuttedPrice) * 100)
                  : 0;
                return (
                  <Link key={product.id} href={`/product/${product.id}`} className="group block no-underline" style={{ color: "inherit" }}>
                    <div className="rounded-xl overflow-hidden transition-all duration-200 group-hover:-translate-y-1"
                      style={{ background: "#0F1C35", border: "1px solid #1E2F50" }}>

                      {/* Image */}
                      <div className="relative overflow-hidden" style={{ aspectRatio: "1/1", background: "#142040" }}>
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 z-10 text-white text-xs font-bold px-2 py-0.5 rounded"
                            style={{ background: "#EF4444" }}>
                            -{discount}%
                          </span>
                        )}
                        <Image
                          src={product.img || "/placeholder.jpg"}
                          alt={product.name}
                          width={300} height={300}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      {/* Body */}
                      <div className="p-3">
                        {product.categoryName && (
                          <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#D4A842" }}>
                            {product.categoryName}
                          </div>
                        )}
                        <div className="text-sm font-semibold leading-snug mb-2 line-clamp-2">{product.name}</div>

                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="text-base font-bold tabular-nums">₹{product.price.toLocaleString("en-IN")}</span>
                          {product.cuttedPrice && product.cuttedPrice > product.price && (
                            <span className="text-xs line-through tabular-nums" style={{ color: "#A0AECB" }}>
                              ₹{product.cuttedPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        {product.ratings > 0 && (
                          <div className="text-xs mb-2" style={{ color: "#A0AECB" }}>
                            <span style={{ color: "#D4A842" }}>{"★".repeat(Math.round(product.ratings))}{"☆".repeat(5 - Math.round(product.ratings))}</span>
                            {" "}{product.ratings} ({product.numOfReviews})
                          </div>
                        )}

                        <div className="w-full py-2 rounded-lg text-center text-xs font-semibold transition-colors"
                          style={{ border: "1px solid #D4A84240", background: "rgba(212,168,66,.08)", color: "#D4A842" }}>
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

      {/* Footer */}
      <footer className="text-center text-xs py-4 px-6" style={{ borderTop: "1px solid #1E2F50", color: "#A0AECB" }}>
        Shop by <strong style={{ color: "#EDF0F7" }}>{vendor.businessName}</strong> · Powered by{" "}
        <Link href="/" style={{ color: "#D4A842" }}>V2Cart</Link>
      </footer>
    </div>
  );
}
