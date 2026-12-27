
"use client";

import { useEffect, useState, type ReactNode } from "react";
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
  Pencil,
  Save,
  X,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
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

type ProfileResponse = {
  success: boolean;
  message: string;
  data?: ProfileUser;
};

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const sessionUser = session?.user as ProfileUser | undefined;

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (!isPending && !sessionUser) {
      router.replace("/login");
    }
  }, [isPending, sessionUser, router]);

  useEffect(() => {
    if (isPending || !sessionUser) return;

    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/profile`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const result: ProfileResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to load profile.");
        }

        setProfile(result.data);
        setName(result.data.name || "");
        setPhone(result.data.phone || "");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load your profile."
        );

        setProfile(sessionUser);
        setName(sessionUser.name || "");
        setPhone(sessionUser.phone || "");
      } finally {
        setIsLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [isPending, sessionUser]);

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

  const handleCancel = () => {
    setName(profile?.name || "");
    setPhone(profile?.phone || "");
    setIsEditing(false);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    if (trimmedName.length > 60) {
      toast.error("Name cannot exceed 60 characters.");
      return;
    }

    if (trimmedPhone.length > 20) {
      toast.error("Phone number cannot exceed 20 characters.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/profile`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: trimmedName,
            phone: trimmedPhone,
          }),
        }
      );

      const result: ProfileResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Failed to update profile.");
      }

      setProfile(result.data);
      setName(result.data.name || "");
      setPhone(result.data.phone || "");
      setIsEditing(false);

      toast.success("Your profile has been updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending || !sessionUser || isLoadingProfile) {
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

  const user = profile || sessionUser;
  const role = user.role || "user";

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "seller"
        ? "Seller"
        : "Buyer";

  const accountStatus = user.isBlocked ? "Blocked" : "Active";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-8">
        <Link
          href={
            role === "admin"
              ? "/admin"
              : role === "seller"
                ? "/seller"
                : "/dashboard/user"
          }
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3">
                <UserCircle size={32} className="text-blue-600" />
                <h1 className="text-3xl font-extrabold text-gray-900">
                  My Profile
                </h1>
              </div>

              <p className="mt-2 text-gray-500">
                View and manage your Bechedaw account information.
              </p>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <Pencil size={17} />
                Edit Profile
              </button>
            )}
          </div>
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
            {isEditing ? (
              <form onSubmit={handleSave}>
                <h3 className="mb-6 text-lg font-bold text-gray-900">
                  Edit Account Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      maxLength={60}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Phone Number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      maxLength={20}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email Address
                    </label>
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                      <Mail size={18} />
                      {user.email || "Not provided"}
                      <span className="ml-auto text-xs font-medium">
                        Cannot be changed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Save Changes
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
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
                    valueColor={
                      user.isBlocked ? "text-red-600" : "text-green-600"
                    }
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
              </>
            )}
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <h3 className="font-bold text-gray-900">
                Account Security
              </h3>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                Your email address, account role, seller approval status, and
                account status cannot be changed from this page.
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
  icon: ReactNode;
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
