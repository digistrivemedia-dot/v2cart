import { getVendorShop } from "@/app/actions";
import { GridProducts, ProductItem, ProductsSkeleton } from "@/components/products";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";

type PageProps = {
  params: Promise<{ vendorId: string }>;
};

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
  return (
    <section className="pt-14">
      <Suspense fallback={<VendorShopSkeleton />}>
        <VendorShop vendorId={vendorId} />
      </Suspense>
    </section>
  );
}

async function VendorShop({ vendorId }: { vendorId: string }) {
  const data = await getVendorShop(vendorId);

  if (!data) return notFound();

  const { vendor, products, productCount } = data;

  const joinedYear = vendor.joinedAt
    ? new Date(vendor.joinedAt).getFullYear()
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Vendor header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="flex-shrink-0">
          {vendor.avatar ? (
            <Image
              src={vendor.avatar}
              alt={vendor.businessName}
              width={80}
              height={80}
              className="w-20 h-20 rounded-full object-cover border-2 border-gray-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-brand-navy flex items-center justify-center text-white text-3xl font-bold select-none">
              {vendor.businessName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 truncate">
            {vendor.businessName}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Sold by <span className="font-medium text-gray-700">{vendor.name}</span>
            {joinedYear && <> · Seller since {joinedYear}</>}
          </p>
        </div>

        <div className="flex-shrink-0 text-right">
          <p className="text-2xl font-bold text-brand-navy">{productCount}</p>
          <p className="text-sm text-gray-500">
            {productCount === 1 ? "Product" : "Products"}
          </p>
        </div>
      </div>

      {/* Products */}
      {products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg font-medium">No products available yet.</p>
          <p className="text-sm mt-1">Check back soon.</p>
        </div>
      ) : (
        <GridProducts>
          {products.map((product: any) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </GridProducts>
      )}
    </div>
  );
}

function VendorShopSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl border border-gray-200 h-32 mb-8 animate-pulse" />
      <ProductsSkeleton items={6} />
    </div>
  );
}
