
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Tag,
  UserRound,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WishlistButton from "@/components/products/WishlistButton";
import AddToCartButton from "@/components/products/AddToCartButton";
import ReviewSection from "@/components/products/ReviewSection";

import { getListingById, getListings } from "@/services/listing.service";
import type { Listing } from "@/types/listing";

type ProductDetailsProps = {
  params: Promise<{
    id: string;
  }>;
};

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

const conditionLabels: Record<string, string> = {
  new: "Brand new",
  "like-new": "Like new",
  good: "Good",
  fair: "Fair",
};

function ProductCard({ product }: { product: Listing }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative h-52 bg-gray-100">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            No image available
          </div>
        )}

        {product.status === "sold" && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
            SOLD
          </span>
        )}
      </div>

      <div className="p-5">
        <p className="text-xs font-medium text-gray-400">
          {product.category?.name}
        </p>

        <h3 className="mt-2 truncate font-bold text-[#102A56] group-hover:text-blue-600">
          {product.title}
        </h3>

        <p className="mt-3 text-xl font-extrabold text-blue-600">
          {formatPrice(product.price)}
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
          <MapPin size={14} />
          {product.location.area}, {product.location.district}
        </div>
      </div>
    </Link>
  );
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsProps) {
  const { id } = await params;

  let product: Listing;

  try {
    product = await getListingById(id);
  } catch {
    notFound();
  }

  let allListings: Listing[] = [];

  try {
    allListings = await getListings();
  } catch {
    allListings = [];
  }

  const relatedProducts = allListings
    .filter(
      (item) =>
        item._id !== product._id &&
        item.category?._id === product.category?._id
    )
    .slice(0, 3);

  const isSold = product.status === "sold";

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-gray-900">
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to products
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative overflow-hidden rounded-3xl bg-gray-100">
              {product.images[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="h-80 w-full object-cover sm:h-[450px]"
                />
              ) : (
                <div className="flex h-80 items-center justify-center text-gray-400 sm:h-[450px]">
                  No product image available
                </div>
              )}

              {isSold && (
                <span className="absolute left-5 top-5 rounded-full bg-red-600 px-5 py-2 text-sm font-extrabold text-white shadow-lg">
                  SOLD
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.images.slice(1).map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="overflow-hidden rounded-xl bg-gray-100"
                  >
                    <img
                      src={image}
                      alt={`${product.title} image ${index + 2}`}
                      className="h-24 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
              <ShieldCheck size={20} className="shrink-0" />
              <p>
                This product has been approved by the Bechedaw
                administration.
              </p>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
                {conditionLabels[product.condition] || product.condition}
              </span>

              {isSold && (
                <span className="rounded-full bg-red-100 px-4 py-2 text-xs font-bold text-red-700">
                  SOLD
                </span>
              )}
            </div>

            <p className="mt-5 text-sm font-semibold text-gray-400">
              {product.category?.name}
            </p>

            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-[#102A56] sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <p className="text-3xl font-extrabold text-blue-600">
                {formatPrice(product.price)}
              </p>

              {product.originalPrice && (
                <p className="text-lg text-gray-400 line-through">
                  {formatPrice(product.originalPrice)}
                </p>
              )}
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-bold text-[#102A56]">
                Product description
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                {product.description}
              </p>
            </div>

            <div className="mt-8 space-y-4 border-y border-gray-200 py-6">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <MapPin size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Location:</strong>{" "}
                  {product.location.area}, {product.location.district},{" "}
                  {product.location.division}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Tag size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Condition:</strong>{" "}
                  {conditionLabels[product.condition] || product.condition}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <UserRound size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Seller:</strong>{" "}
                  {product.seller?.name || "Bechedaw seller"}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <ShoppingBag size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Views:</strong>{" "}
                  {product.views}
                </span>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-5">
              <h2 className="font-bold text-[#102A56]">
                {isSold ? "This product has been sold" : "Interested in this product?"}
              </h2>

              {isSold ? (
                <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
                  <p className="text-sm font-medium leading-6 text-red-700">
                    Sorry, this product is no longer available for purchase.
                    You can still view its details and customer reviews.
                  </p>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Add this product to your cart and continue to checkout
                    when you are ready.
                  </p>

                  <div className="mt-5">
                    <AddToCartButton
                      product={{
                        id: product._id,
                        title: product.title,
                        price: product.price,
                        image: product.images[0] || "",
                        sellerId: product.seller?._id || "",
                      }}
                    />
                  </div>

                  <Link
                    href="/cart"
                    className="mt-3 flex w-full items-center justify-center rounded-xl border border-blue-200 px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                  >
                    View Shopping Cart
                  </Link>
                </>
              )}

              <div className="mt-4">
                <WishlistButton productId={product._id} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <ReviewSection listingId={product._id} />

      {relatedProducts.length > 0 && (
        <section className="border-t border-gray-100 bg-white py-14">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="text-2xl font-extrabold text-[#102A56]">
              You may also like
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
