"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WishlistButton from "@/components/products/WishlistButton";
import { useWishlist } from "@/context/WishlistContext";
import { getListings } from "@/services/listing.service";
import type { Listing } from "@/types/listing";

function NavbarFallback() {
  return <div className="h-20 bg-white" />;
}

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  const [products, setProducts] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadWishlistProducts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const listings = await getListings();

        const savedProducts = listings.filter(
          (product) =>
            wishlist.includes(product._id) &&
            product.status === "approved"
        );

        setProducts(savedProducts);
      } catch {
        setError("Unable to load your wishlist. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadWishlistProducts();
  }, [wishlist]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-gray-900">
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>

      <section className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600">
              <Heart size={21} />
              <span className="text-sm font-bold uppercase tracking-widest">
                Your collection
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-[#102A56] sm:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Keep track of products you are interested in.
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
            {products.length}{" "}
            {products.length === 1 ? "Product" : "Products"}
          </span>
        </div>

        {isLoading ? (
          <div className="mt-12 rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center">
            <p className="text-sm text-gray-500">
              Loading your wishlist...
            </p>
          </div>
        ) : error ? (
          <div className="mt-12 rounded-3xl border border-red-100 bg-white px-6 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 flex flex-col items-center rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
              <Heart size={36} className="text-blue-500" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-[#102A56]">
              Your wishlist is empty
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
              You haven't saved any products yet. Explore the
              marketplace and add products you like to your wishlist.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <ShoppingBag size={18} />
              Explore products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <Link href={`/products/${product._id}`}>
                  <div
                    className="h-56 bg-gray-100 bg-cover bg-center"
                    style={{
                      backgroundImage: product.images[0]
                        ? `url('${product.images[0]}')`
                        : undefined,
                    }}
                  />
                </Link>

                <div className="p-5">
                  <p className="text-xs font-medium text-gray-400">
                    {product.category.name}
                  </p>

                  <Link href={`/products/${product._id}`}>
                    <h2 className="mt-2 truncate font-bold text-[#102A56] transition hover:text-blue-600">
                      {product.title}
                    </h2>
                  </Link>

                  <p className="mt-3 text-xl font-extrabold text-blue-600">
                    ৳ {product.price.toLocaleString("en-BD")}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                    <MapPin size={14} />
                    {product.location.area},{" "}
                    {product.location.district}
                  </div>

                  <WishlistButton productId={product._id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}