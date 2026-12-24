import Link from "next/link";
import Footer from "@/components/layout/Footer";
import {
  ArrowRight,
  Armchair,
  BookOpen,
  CarFront,
  CheckCircle2,
  Dumbbell,
  Grid2X2,
  Heart,
  House,
  MapPin,
  Search,
  ShieldCheck,
  Smartphone,
  Shirt,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import homepageData from "@/data/homepage.json";
import { getListings } from "@/services/listing.service";
import type { Listing } from "@/types/listing";

const categoryIcons: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  "car-front": CarFront,
  house: House,
  shirt: Shirt,
  armchair: Armchair,
  dumbbell: Dumbbell,
  "book-open": BookOpen,
  "grid-2x2": Grid2X2,
};

async function getHomepageListings(): Promise<Listing[]> {
  try {
    const listings = await getListings();

    return listings
      .filter((listing) => listing.status === "approved")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 8);
  } catch (error) {
    console.error("Failed to load homepage listings:", error);
    return [];
  }
}

export default async function Home() {
  const latestListings = await getHomepageListings();

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Navbar />

      <section className="relative overflow-hidden bg-[#EFF6FF]">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-sky-100/80 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <Sparkles size={16} />
              Your community marketplace
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#102A56] sm:text-5xl lg:text-6xl">
              Give pre-loved things a{" "}
              <span className="text-[#2563EB]">new home.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
              Buy smarter, sell easier, and discover amazing finds from people
              in your community. Great deals are closer than you think.
            </p>

            <form action="/products" method="GET" className="mt-9">
              <div className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-lg shadow-blue-900/5 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <Search className="shrink-0 text-blue-600" size={21} />
                  <input
                    name="search"
                    type="search"
                    placeholder="What are you looking for?"
                    className="h-12 w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>

                <div className="flex items-center gap-2 border-t border-gray-100 px-3 sm:border-l sm:border-t-0">
                  <MapPin className="shrink-0 text-gray-400" size={18} />
                  <select
                    name="location"
                    defaultValue=""
                    aria-label="Select location"
                    className="h-12 w-full bg-transparent text-sm text-gray-600 outline-none sm:w-32"
                  >
                    <option value="">All locations</option>
                    <option value="Dhaka">Dhaka</option>
                    <option value="Khulna">Khulna</option>
                    <option value="Chattogram">Chattogram</option>
                    <option value="Rajshahi">Rajshahi</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Search
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-blue-600" />
                Community marketplace
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-600" />
                Moderated listings
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-5 top-12 h-24 w-24 rounded-3xl bg-blue-200/70" />
            <div className="absolute -right-3 bottom-10 h-28 w-28 rounded-full bg-sky-200/70" />

            <div className="relative rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-blue-900/10 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    Discover something special
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#102A56]">
                    Finds worth sharing
                  </h2>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600">
                  Bechedaw picks
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div
                  className="flex h-48 flex-col justify-end rounded-2xl bg-cover bg-center p-4 sm:h-56"
                  style={{
                    backgroundImage:
                      "linear-gradient(0deg, rgba(0,0,0,.55), transparent 65%), url('https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&q=85')",
                  }}
                >
                  <span className="text-xs font-medium text-white/80">
                    Electronics
                  </span>
                  <span className="mt-1 font-bold text-white">
                    Tech for less
                  </span>
                </div>

                <div
                  className="mt-7 flex h-48 flex-col justify-end rounded-2xl bg-cover bg-center p-4 sm:h-56"
                  style={{
                    backgroundImage:
                      "linear-gradient(0deg, rgba(0,0,0,.55), transparent 65%), url('https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=85')",
                  }}
                >
                  <span className="text-xs font-medium text-white/80">
                    Home & living
                  </span>
                  <span className="mt-1 font-bold text-white">
                    Make room for new
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#EFF6FF] px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-600">
                    <Heart size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#102A56]">
                      Better finds, closer to you
                    </p>
                    <p className="text-xs text-gray-500">
                      Explore your local community
                    </p>
                  </div>
                </div>
                <ArrowRight size={19} className="text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Browse marketplace
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56]">
              Explore popular categories
            </h2>
            <p className="mt-2 text-gray-500">
              Find exactly what you need from different categories.
            </p>
          </div>

          <Link
            href="/products"
            className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            View all <ArrowRight size={17} />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {homepageData.categories.map((category) => {
            const Icon = categoryIcons[category.icon] || Grid2X2;

            return (
              <Link
                key={category.name}
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className="group flex flex-col items-center rounded-2xl border border-gray-100 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} ${category.iconColor} transition group-hover:scale-105`}
                >
                  <Icon size={26} strokeWidth={1.8} />
                </span>

                <span className="mt-3 text-sm font-semibold text-gray-700">
                  {category.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="featured" className="bg-[#F8FAFC] py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Recently added
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56]">
                Latest finds
              </h2>
              <p className="mt-2 text-gray-500">
                Discover the latest approved products from our marketplace.
              </p>
            </div>

            <Link
              href="/products"
              className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              Explore listings <ArrowRight size={17} />
            </Link>
          </div>

          {latestListings.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {latestListings.map((listing) => (
                <article
                  key={listing._id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <Link
                    href={`/products/${listing._id}`}
                    className="block"
                    aria-label={`View ${listing.title}`}
                  >
                    <div
                      className="relative h-52 bg-gray-100 bg-cover bg-center"
                      style={
                        listing.images?.[0]
                          ? {
                              backgroundImage: `url("${listing.images[0]}")`,
                            }
                          : undefined
                      }
                    >
                      {!listing.images?.[0] && (
                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                          No image available
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-blue-600 shadow-sm">
                        Available
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="text-xs font-medium text-gray-400">
                        {listing.category?.name || "Uncategorized"}
                      </p>

                      <h3 className="mt-1 truncate font-bold text-[#102A56] transition group-hover:text-blue-600">
                        {listing.title}
                      </h3>

                      <p className="mt-2 text-xl font-extrabold text-blue-600">
                        ৳{listing.price.toLocaleString("en-BD")}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {listing.location?.district || "Location unavailable"}
                        </span>

                        <span className="capitalize">
                          {listing.condition.replace("-", " ")}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="px-4 pb-4">
                    <Link
                      href={`/products/${listing._id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-600 transition hover:bg-blue-600 hover:text-white"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Grid2X2 size={25} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-[#102A56]">
                No listings available yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Check back soon or explore our marketplace.
              </p>

              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Browse marketplace
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="rounded-3xl bg-[#102A56] px-6 py-12 text-white sm:px-12 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-300">
                Simple, local, convenient
              </p>

              <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
                A better way to buy and sell in your community.
              </h2>

              <p className="mt-4 max-w-lg leading-7 text-white/65">
                Turn things you no longer need into someone else's next
                favorite find. Discover value while giving useful products a
                second life.
              </p>

              <Link
                href="/register"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 font-bold text-white transition hover:bg-blue-500"
              >
                Join Bechedaw <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {homepageData.benefits.map((benefit) => (
                <div
                  key={benefit.number}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="text-sm font-extrabold text-blue-300">
                    {benefit.number}
                  </span>

                  <h3 className="mt-5 font-bold">{benefit.title}</h3>

                  <p className="mt-2 text-sm leading-6 text-white/55">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}