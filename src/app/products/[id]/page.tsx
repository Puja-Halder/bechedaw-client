
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import homepageData from "@/data/homepage.json";

type ProductDetailsProps = {
  params: Promise<{
    id: string;
  }>;
};

function NavbarFallback() {
  return <div className="h-20 bg-white" />;
}

function ProductDetailsLoading() {
  return (
    <section className="mx-auto max-w-7xl animate-pulse px-5 py-10 lg:px-8">
      <div className="h-5 w-36 rounded bg-gray-200" />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="h-80 rounded-3xl bg-gray-200 sm:h-[450px]" />
        <div>
          <div className="h-8 w-32 rounded bg-gray-200" />
          <div className="mt-5 h-10 w-3/4 rounded bg-gray-200" />
          <div className="mt-6 h-8 w-40 rounded bg-gray-200" />
          <div className="mt-10 h-32 rounded bg-gray-100" />
        </div>
      </div>
    </section>
  );
}

async function ProductDetailsContent({
  params,
}: ProductDetailsProps) {
  const { id } = await params;

  const product = homepageData.products.find(
    (item) => String(item.id) === id
  );

  if (!product) {
    notFound();
  }

  const sameCategoryProducts = homepageData.products.filter(
    (item) =>
      item.id !== product.id &&
      item.category.toLowerCase() === product.category.toLowerCase()
  );

  const relatedProducts =
    sameCategoryProducts.length > 0
      ? sameCategoryProducts
      : homepageData.products.filter((item) => item.id !== product.id);

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to products
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div
              className="h-80 rounded-3xl bg-gray-100 bg-cover bg-center sm:h-[450px]"
              style={{
                backgroundImage: `url('${product.image}')`,
              }}
            />

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
              <ShieldCheck size={20} className="shrink-0" />
              <p>
                Bechedaw marketplace listings are subject to admin moderation.
              </p>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
              {product.tag}
            </span>

            <p className="mt-5 text-sm font-semibold text-gray-400">
              {product.category}
            </p>

            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-[#102A56] sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-6 text-3xl font-extrabold text-blue-600">
              {product.price}
            </p>

            <div className="mt-6">
              <h2 className="text-lg font-bold text-[#102A56]">
                Product description
              </h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                {product.description}
              </p>
            </div>

            <div className="mt-8 space-y-4 border-y border-gray-200 py-6">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <MapPin size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Location:</strong>{" "}
                  {product.location}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Tag size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Condition:</strong>{" "}
                  {product.condition}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <ShoppingBag size={19} className="text-blue-600" />
                <span>
                  <strong className="text-gray-800">Listing type:</strong>{" "}
                  Community marketplace
                </span>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-5">
              <h2 className="font-bold text-[#102A56]">
                Interested in this product?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Sign in to your Bechedaw account to explore buying options.
              </p>

              <Link
                href="/login"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <ShoppingBag size={18} />
                Log in to continue
              </Link>

              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                <Heart size={18} />
                Add to wishlist
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                More to explore
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#102A56] sm:text-3xl">
                You may also like
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Discover more products from our community.
              </p>
            </div>

            <Link
              href="/products"
              className="text-sm font-bold text-blue-600 transition hover:text-blue-700"
            >
              View all products
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <div
                  className="h-52 bg-gray-100 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${item.image}')`,
                  }}
                />

                <div className="p-5">
                  <p className="text-xs font-medium text-gray-400">
                    {item.category}
                  </p>

                  <h3 className="mt-2 truncate font-bold text-[#102A56] transition group-hover:text-blue-600">
                    {item.name}
                  </h3>

                  <p className="mt-3 text-xl font-extrabold text-blue-600">
                    {item.price}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                    <MapPin size={14} />
                    {item.location}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function ProductDetailsPage(props: ProductDetailsProps) {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-gray-900">
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>

      <Suspense fallback={<ProductDetailsLoading />}>
        <ProductDetailsContent params={props.params} />
      </Suspense>

      <Footer />
    </main>
  );
}
