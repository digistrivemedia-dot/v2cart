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
    <div style={{ background: "#09111F", minHeight: "100vh", color: "#EDF0F7", fontFamily: "inherit" }}>
      {/* Hero */}
      <section style={{
        background: "linear-gradient(180deg,#0D1B3E 0%,#071226 100%)",
        borderBottom: "1px solid #1E2F50",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* dot pattern */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.05, zIndex: 0,
          backgroundImage: "radial-gradient(circle,#D4A842 1px,transparent 1px)",
          backgroundSize: "32px 32px",
        }} />
        {/* gold glow */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          background: "radial-gradient(ellipse 55% 70% at 75% 50%,rgba(212,168,66,.1) 0%,transparent 70%)",
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", padding: "52px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
            {/* Avatar */}
            <div style={{
              width: 80, height: 80, borderRadius: "50%", border: "2px solid #D4A842",
              overflow: "hidden", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "#142348", color: "#D4A842", fontSize: 28, fontWeight: 700,
            }}>
              {vendor.avatar ? (
                <Image src={vendor.avatar} alt={vendor.businessName} width={80} height={80} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
              ) : initial}
            </div>

            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#D4A842", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 20, height: 1, background: "#D4A842", display: "inline-block" }} />
                Official Store
              </div>
              <h1 style={{ fontSize: "clamp(26px,4vw,42px)", fontWeight: 700, lineHeight: 1.15, margin: 0, marginBottom: 6 }}>
                {vendor.businessName}
              </h1>
              <p style={{ fontSize: 14, color: "#A0AECB", margin: 0 }}>
                Sold by <strong style={{ color: "#EDF0F7" }}>{vendor.name}</strong>
                {joinedYear && <> · Seller since {joinedYear}</>}
              </p>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: 32 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#D4A842", fontVariantNumeric: "tabular-nums" }}>{productCount}</div>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em", color: "#A0AECB", marginTop: 2 }}>Products</div>
              </div>
              {joinedYear && (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#D4A842" }}>{joinedYear}</div>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em", color: "#A0AECB", marginTop: 2 }}>Est.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
        {products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#A0AECB" }}>
            <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>No products available yet.</p>
            <p style={{ fontSize: 14 }}>Check back soon.</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, color: "#A0AECB", marginBottom: 20 }}>
              Showing <strong style={{ color: "#EDF0F7" }}>{productCount}</strong> product{productCount !== 1 ? "s" : ""}
            </p>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
              gap: 16,
            }}>
              {products.map((product: any) => {
                const discount = product.cuttedPrice && product.cuttedPrice > product.price
                  ? Math.round((1 - product.price / product.cuttedPrice) * 100)
                  : 0;
                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <div style={{
                      background: "#0F1C35", border: "1px solid #1E2F50",
                      borderRadius: 10, overflow: "hidden", cursor: "pointer",
                      transition: "border-color .2s, transform .2s",
                    }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#D4A84240";
                        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#1E2F50";
                        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                      }}
                    >
                      {/* Image */}
                      <div style={{ aspectRatio: "1/1", overflow: "hidden", background: "#142040", position: "relative" }}>
                        {discount > 0 && (
                          <span style={{
                            position: "absolute", top: 10, left: 10, zIndex: 2,
                            background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700,
                            padding: "3px 7px", borderRadius: 4, letterSpacing: "0.04em",
                          }}>
                            -{discount}%
                          </span>
                        )}
                        <Image
                          src={product.img || "/placeholder.jpg"}
                          alt={product.name}
                          width={300}
                          height={300}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>

                      {/* Body */}
                      <div style={{ padding: "14px" }}>
                        {product.categoryName && (
                          <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#D4A842", marginBottom: 4 }}>
                            {product.categoryName}
                          </div>
                        )}
                        <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, marginBottom: 8, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                          {product.name}
                        </div>

                        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
                          <span style={{ fontSize: 16, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.cuttedPrice && product.cuttedPrice > product.price && (
                            <span style={{ fontSize: 12, color: "#A0AECB", textDecoration: "line-through", fontVariantNumeric: "tabular-nums" }}>
                              ₹{product.cuttedPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        {product.ratings > 0 && (
                          <div style={{ fontSize: 12, color: "#A0AECB", marginBottom: 10 }}>
                            <span style={{ color: "#D4A842" }}>{"★".repeat(Math.round(product.ratings))}{"☆".repeat(5 - Math.round(product.ratings))}</span>
                            {" "}{product.ratings} ({product.numOfReviews})
                          </div>
                        )}

                        <div style={{
                          width: "100%", padding: "9px 0", borderRadius: 7,
                          border: "1px solid #D4A84240", background: "rgba(212,168,66,.08)",
                          color: "#D4A842", fontSize: 13, fontWeight: 600,
                          textAlign: "center", cursor: "pointer",
                        }}>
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
      </section>

      {/* Footer strip */}
      <footer style={{
        background: "#0F1C35", borderTop: "1px solid #1E2F50",
        padding: "16px 24px", textAlign: "center", fontSize: 12, color: "#A0AECB",
      }}>
        Shop by <strong style={{ color: "#EDF0F7" }}>{vendor.businessName}</strong> · Powered by{" "}
        <Link href="/" style={{ color: "#D4A842", textDecoration: "none" }}>V2Cart</Link>
      </footer>
    </div>
  );
}
