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
import { getCatalogPage } from "@/services/listing.service";
import type { Listing } from "@/types/listing";

type ProductsPageProps = {
  searchParams: Promise<{
    search?: string;
    location?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    sort?: string;
    page?: string;
  }>;
};

async function ProductsContent({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const search = params.search?.trim() || "";
  const location = params.location?.trim() || "";
  const category = params.category || "";
  const condition = params.condition || "";
  const sort = params.sort || "";

  const parsedPage = Number(params.page);
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let products: Listing[] = [];
  let total = 0;
  let currentPage = page;
  let totalPages = 0;
  let hasNextPage = false;
  let hasPreviousPage = false;
  let hasError = false;

  try {
    const result = await getCatalogPage({
      search,
      location,
      category,
      minPrice: params.minPrice?.trim() || undefined,
      maxPrice: params.maxPrice?.trim() || undefined,
      condition,
      sort,
      page,
      limit: 12,
    });

    products = result.data;
    total = result.pagination.total;
    currentPage = result.pagination.page;
    totalPages = result.pagination.totalPages;
    hasNextPage = result.pagination.hasNextPage;
    hasPreviousPage = result.pagination.hasPreviousPage;
  } catch {
    hasError = true;
  }

  const categories = Array.from(
    new Map(
      products.map((product) => [
        product.category._id,
        product.category,
      ])
    ).values()
  );

  const formatCondition = (value: Listing["condition"]) => {
    const conditions: Record<Listing["condition"], string> = {
      new: "New",
      "like-new": "Like new",
      good: "Good",
      fair: "Fair",
    };

    return conditions[value];
  };

  const formatPrice = (price: number) =>
    `৳ ${price.toLocaleString("en-BD")}`;

  const buildPageHref = (nextPage: number) => {
    const query = new URLSearchParams();

    if (search) query.set("search", search);
    if (location) query.set("location", location);
    if (category) query.set("category", category);
    if (params.minPrice) query.set("minPrice", params.minPrice);
    if (params.maxPrice) query.set("maxPrice", params.maxPrice);
    if (condition) query.set("condition", condition);
    if (sort) query.set("sort", sort);

    query.set("page", String(nextPage));

    return `/products?${query.toString()}`;
  };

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
            className="mt-8 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm"
          >
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="search"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Search products
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 px-3">
                  <Search size={19} className="shrink-0 text-blue-600" />

                  <input
                    id="search"
                    type="search"
                    name="search"
                    defaultValue={search}
                    placeholder="Search by product name..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Category
                </label>

                <select
                  id="category"
                  name="category"
                  defaultValue={category}
                  className="h-12 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-700 outline-none focus:border-blue-400"
                >
                  <option value="">All categories</option>

                  {categories.map((item) => (
                    <option key={item._id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Location
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 px-3">
                  <MapPin size={18} className="shrink-0 text-blue-600" />

                  <input
                    id="location"
                    type="text"
                    name="location"
                    defaultValue={location}
                    placeholder="Enter area or district..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="minPrice"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Minimum price (৳)
                </label>

                <input
                  id="minPrice"
                  type="number"
                  name="minPrice"
                  min="0"
                  step="1"
                  defaultValue={params.minPrice || ""}
                  placeholder="e.g. 500"
                  className="h-12 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label
                  htmlFor="maxPrice"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Maximum price (৳)
                </label>

                <input
                  id="maxPrice"
                  type="number"
                  name="maxPrice"
                  min="0"
                  step="1"
                  defaultValue={params.maxPrice || ""}
                  placeholder="e.g. 50000"
                  className="h-12 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label
                  htmlFor="condition"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Condition
                </label>

                <select
                  id="condition"
                  name="condition"
                  defaultValue={condition}
                  className="h-12 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-700 outline-none focus:border-blue-400"
                >
                  <option value="">All conditions</option>
                  <option value="new">New</option>
                  <option value="like-new">Like new</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="sort"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Sort products
                </label>

                <select
                  id="sort"
                  name="sort"
                  defaultValue={sort}
                  className="h-12 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-700 outline-none focus:border-blue-400"
                >
                  <option value="">Default order</option>
                  <option value="newest">Newest first</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="popular">Most popular</option>
                  <option value="title-asc">Name: A to Z</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
              <button
                type="submit"
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <SlidersHorizontal size={17} />
                Apply Filters
              </button>

              <Link
                href="/products"
                className="flex h-12 items-center justify-center rounded-xl border border-gray-200 px-6 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Clear Filters
              </Link>
            </div>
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
              {total} {total === 1 ? "product" : "products"} found
            </p>
          </div>

          <Link
            href="/products"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Clear filters
          </Link>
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
        ) : products.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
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

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                {hasPreviousPage ? (
                  <Link
                    href={buildPageHref(currentPage - 1)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    <ArrowLeft size={16} />
                    Previous
                  </Link>
                ) : (
                  <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-5 text-sm font-semibold text-gray-400">
                    <ArrowLeft size={16} />
                    Previous
                  </span>
                )}

                <span className="text-sm font-semibold text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                {hasNextPage ? (
                  <Link
                    href={buildPageHref(currentPage + 1)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Next
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-5 text-sm font-semibold text-gray-400">
                    Next
                    <ArrowRight size={16} />
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="mt-10 rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
            <Search className="mx-auto text-gray-300" size={42} />

            <h3 className="mt-4 text-xl font-bold text-[#102A56]">
              No products found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your category, price range, location, or search term.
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
        <div className="mt-8 h-40 rounded-xl bg-gray-100" />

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