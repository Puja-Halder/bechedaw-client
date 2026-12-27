"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  ShieldCheck,
  Users,
  Package,
  Star,
  ChartColumnIncreasing,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        role?: string;
        isBlocked?: boolean;
      }
    | undefined;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.isBlocked) {
      toast.error("Your account has been blocked.");
      router.replace("/login");
      return;
    }

    if (user?.role !== "admin") {
      router.replace("/");
    }
  }, [session, isPending, user?.role, user?.isBlocked, router]);

  if (
    isPending ||
    !session ||
    user?.role !== "admin" ||
    user?.isBlocked
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </main>
    );
  }

  const dashboardCards = [
    {
      title: "Platform Analytics",
      description:
        "Monitor marketplace users, listings, orders, revenue, and seller performance.",
      href: "/admin/analytics",
      icon: ChartColumnIncreasing,
    },
    {
      title: "Seller Applications",
      description: "Review applications and approve or reject sellers.",
      href: "/admin/seller-applications",
      icon: ClipboardList,
    },
    {
      title: "Listing Management",
      description: "Review submitted products and approve or reject listings.",
      href: "/admin/listings",
      icon: Package,
    },
    {
      title: "User Management",
      description: "Manage marketplace users and account access.",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Reviews & Ratings",
      description:
        "Review customer feedback and approve or reject product reviews.",
      href: "/admin/reviews",
      icon: Star,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link href="/" className="text-2xl font-extrabold text-[#102A56]">
            Beche<span className="text-blue-600">daw</span>
            <span className="ml-2 text-sm font-semibold text-gray-500">
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <ArrowLeft size={16} />
              Back to Marketplace
            </Link>

            <button
              onClick={async () => {
                await authClient.signOut();
                router.replace("/login");
              }}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <ShieldCheck size={18} />
            Administrator Portal
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Welcome, {user?.name || "Administrator"}
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your Bechedaw marketplace from one place.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {dashboardCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={24} />
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  {card.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {card.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-sm font-bold text-blue-600">
                  Manage
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}