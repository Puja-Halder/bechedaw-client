
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  UserCircle,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Store,
  ArrowLeft,
  BadgeCheck,
  Lock,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";

type ProfileUser = {
  name?: string;
  email?: string;
  emailVerified?: boolean;
  phone?: string;
  role?: string;
  sellerStatus?: string;
  isBlocked?: boolean;
  createdAt?: Date | string;
};

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as ProfileUser | undefined;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  const formatDate = (date?: Date | string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const role = user?.role || "user";

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "seller"
        ? "Seller"
        : "Buyer";

  const accountStatus = user?.isBlocked ? "Blocked" : "Active";

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-8">
        <Link
          href={role === "admin" ? "/admin" : role === "seller" ? "/seller" : "/dashboard/user"}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <UserCircle size={32} className="text-blue-600" />
            <h1 className="text-3xl font-extrabold text-gray-900">
              My Profile
            </h1>
          </div>

          <p className="mt-2 text-gray-500">
            View your Bechedaw account information and status.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-700 to-blue-500 px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                <UserCircle size={48} />
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold">
                  {user.name || "Bechedaw User"}
                </h2>
                <p className="mt-1 text-sm text-blue-100">
                  {user.email}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold">
                  {roleLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="mb-6 text-lg font-bold text-gray-900">
              Account Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <ProfileField
                icon={<UserCircle size={20} />}
                label="Full Name"
                value={user.name || "Not provided"}
              />

              <ProfileField
                icon={<Mail size={20} />}
                label="Email Address"
                value={user.email || "Not provided"}
              />

              <ProfileField
                icon={<Phone size={20} />}
                label="Phone Number"
                value={user.phone || "Not provided"}
              />

              <ProfileField
                icon={<ShieldCheck size={20} />}
                label="Account Role"
                value={roleLabel}
              />

              <ProfileField
                icon={<BadgeCheck size={20} />}
                label="Email Verification"
                value={user.emailVerified ? "Verified" : "Not verified"}
              />

              <ProfileField
                icon={<Lock size={20} />}
                label="Account Status"
                value={accountStatus}
                valueColor={user.isBlocked ? "text-red-600" : "text-green-600"}
              />

              <ProfileField
                icon={<CalendarDays size={20} />}
                label="Member Since"
                value={formatDate(user.createdAt)}
              />

              {role === "seller" && (
                <ProfileField
                  icon={<Store size={20} />}
                  label="Seller Approval Status"
                  value={user.sellerStatus || "Not available"}
                  capitalize
                />
              )}
            </div>
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <h3 className="font-bold text-gray-900">
                Account Information
              </h3>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                This page displays the information associated with your
                currently logged-in Bechedaw account.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ProfileField({
  icon,
  label,
  value,
  valueColor = "text-gray-900",
  capitalize = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
  capitalize?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 p-4">
      <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p
          className={`mt-1 break-words text-sm font-semibold ${valueColor} ${
            capitalize ? "capitalize" : ""
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
