"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";

export default function SellerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role;
  const sellerStatus = user?.sellerStatus;
  const isBlocked = user?.isBlocked;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/");
    }

    if (!isPending && session && role !== "seller") {
      router.replace("/");
    }
  }, [isPending, session, role, router]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();

      toast.success("Logged out successfully.");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    }
  };

  if (isPending || !session || role !== "seller") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">
            Loading seller dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
              <Store size={17} />
              Seller Portal
            </div>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Welcome, {user?.name || "Seller"}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your marketplace selling activities.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>

        {isBlocked ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={24} />
              <h2 className="text-lg font-bold">Account restricted</h2>
            </div>

            <p className="mt-3 text-sm leading-6 text-red-700">
              Your account has been blocked by the administrator. You cannot
              access seller activities. Please contact the administrator for
              assistance.
            </p>
          </div>
        ) : sellerStatus !== "approved" ? (
          <div className="rounded-xl border border-amber-200 bg-white p-8 shadow-sm">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Clock size={28} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Seller approval pending
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600">
              Your seller account has been created successfully. Complete your
              seller application so an administrator can review your shop
              information and approve your account.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
              <Clock size={16} />
              Awaiting approval
            </div>

            <div className="mt-6">
              <Link
                href="/seller/apply"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <FileText size={18} />
                Complete Seller Application
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 rounded-xl bg-blue-600 p-7 text-white shadow-sm">
              <div className="flex items-center gap-3">
                <ShieldCheck size={28} />

                <div>
                  <h2 className="text-xl font-bold">
                    Your seller account is approved!
                  </h2>

                  <p className="mt-1 text-sm text-blue-100">
                    You can now publish products on Bechedaw.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <PlusCircle size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Create a listing
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Add a product with its photos, price, condition, category,
                  and location.
                </p>

                <Link
                  href="/seller/listings/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <PlusCircle size={17} />
                  Create listing
                </Link>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Package size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  My Listings
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  View your submitted products, check approval status, and
                  track listing views.
                </p>

                <Link
                  href="/seller/listings"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                >
                  <Package size={17} />
                  View my listings
                </Link>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <ShoppingBag size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Received Orders
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  View customer orders, process paid orders, and update
                  shipping progress.
                </p>

                <Link
                  href="/seller/orders"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                  <ShoppingBag size={17} />
                  Manage orders
                </Link>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <LayoutDashboard size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Seller account
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Your seller account is active. Listings will be reviewed by
                  an administrator before appearing publicly.
                </p>

                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                  <ShieldCheck size={16} />
                  Approved seller
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}