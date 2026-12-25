
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WishlistButton from "@/components/products/WishlistButton";
import { getCatalogListings } from "@/services/listing.service";
import type { Listing } from "@/types/listing";

type ProductsPageProps = {
  searchParams: Promise<{
    search?: string;
    location?: string;
    category?: string;
  }>;
};

async function ProductsContent({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const search = params.search?.trim().toLowerCase() || "";
  const location = params.location || "";
  const category = params.category || "";

  let products: Listing[] = [];
  let hasError = false;

  try {
    products = await getCatalogListings();
  } catch {
    hasError = true;
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !search ||
      product.title.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search) ||
      product.category.name.toLowerCase().includes(search);

    const matchesLocation =
      !location || product.location.district === location;

    const matchesCategory =
      !category ||
      product.category.name.toLowerCase() === category.toLowerCase();

    return matchesSearch && matchesLocation && matchesCategory;
  });

  const categories = Array.from(
    new Map(
      products.map((product) => [
        product.category._id,
        product.category,
      ])
    ).values()
  );

  const locations = Array.from(
    new Set(products.map((product) => product.location.district))
  ).sort();

  const formatCondition = (condition: Listing["condition"]) => {
    const conditions: Record<Listing["condition"], string> = {
      new: "New",
      "like-new": "Like new",
      good: "Good",
      fair: "Fair",
    };

    return conditions[condition];
  };

  const formatPrice = (price: number) =>
    `৳ ${price.toLocaleString("en-BD")}`;

  return (
    <>
      <section className="border-b border-blue-100 bg-[#EFF6FF]">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Bechedaw marketplace
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl">
            Explore products
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Discover pre-loved products and great deals from your community.
            Browse sold products too and read what buyers think about them.
          </p>

          <form
            action="/products"
            method="GET"
            className="mt-8 grid gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm sm:grid-cols-[1fr_180px_auto]"
          >
            <div className="flex items-center gap-3 px-3">
              <Search size={20} className="shrink-0 text-blue-600" />

              <input
                type="search"
                name="search"
                defaultValue={params.search || ""}
                placeholder="Search products..."
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
              />
            </div>

            <select
              name="location"
              defaultValue={location}
              aria-label="Filter by location"
              className="h-12 rounded-xl border border-gray-100 px-3 text-sm text-gray-600 outline-none focus:border-blue-400"
            >
              <option value="">All locations</option>

              {locations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="hidden"
              name="category"
              value={category}
            />

            <button
              type="submit"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <SlidersHorizontal size={17} />
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#102A56]">
              All products
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"} found
            </p>
          </div>

          <Link
            href="/products"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Clear filters
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/products"
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              !category
                ? "bg-blue-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600"
            }`}
          >
            All
          </Link>

          {categories.map((item) => (
            <Link
              key={item._id}
              href={`/products?category=${encodeURIComponent(item.name)}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === item.name
                  ? "bg-blue-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {hasError ? (
          <div className="mt-10 rounded-2xl border border-red-100 bg-white px-5 py-16 text-center">
            <h3 className="text-xl font-bold text-[#102A56]">
              Unable to load products
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              We couldn't connect to the marketplace. Please try again.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              Try again
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const isSold = product.status === "sold";

              return (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <Link
                    href={`/products/${product._id}`}
                    className="group block"
                  >
                    <div className="relative h-52 bg-gray-100">
                      {product.images[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className={`h-full w-full object-cover ${
                            isSold ? "opacity-70" : ""
                          }`}
                        />
                      )}

                      {isSold ? (
                        <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1.5 text-xs font-extrabold tracking-wide text-white shadow-sm">
                          SOLD
                        </span>
                      ) : (
                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-blue-600 shadow-sm">
                          {product.isFeatured
                            ? "Featured"
                            : formatCondition(product.condition)}
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <p className="text-xs font-medium text-gray-400">
                        {product.category.name}
                      </p>

                      <h3 className="mt-1 truncate font-bold text-[#102A56] transition group-hover:text-blue-600">
                        {product.title}
                      </h3>

                      <p
                        className={`mt-2 text-xl font-extrabold ${
                          isSold ? "text-gray-500" : "text-blue-600"
                        }`}
                      >
                        {formatPrice(product.price)}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {product.location.district}
                        </span>

                        <span>
                          {isSold
                            ? "Sold"
                            : formatCondition(product.condition)}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="px-4 pb-4">
                    {isSold ? (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-600">
                        This product has been sold. View details and reviews.
                      </p>
                    ) : (
                      <WishlistButton productId={product._id} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
            <Search className="mx-auto text-gray-300" size={42} />

            <h3 className="mt-4 text-xl font-bold text-[#102A56]">
              No products found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try another search term, location, or category.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              View all products
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}

function ProductsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-gray-200" />
        <div className="mt-4 h-4 w-96 max-w-full rounded bg-gray-100" />
        <div className="mt-8 h-14 rounded-xl bg-gray-100" />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-64 rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProductsPage(props: ProductsPageProps) {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-gray-900">
      <Navbar />

      <Suspense fallback={<ProductsLoading />}>
        <ProductsContent searchParams={props.searchParams} />
      </Suspense>

      <Footer />
    </main>
  );
}
