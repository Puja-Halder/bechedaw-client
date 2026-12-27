
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  ShoppingBag,
  Store,
  X,
  LayoutDashboard,
  LogOut,
  UserCircle,
  ClipboardList,
  CircleUserRound,
} from "lucide-react";
import { toast } from "sonner";
import homepageData from "@/data/homepage.json";
import { useWishlist } from "@/context/WishlistContext";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { wishlist } = useWishlist();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: string;
      }
    | undefined;

  const isLoggedIn = !!user;
  const role = user?.role || "user";
  const canUseWishlist = isLoggedIn && role === "user";
  const isWishlistActive = pathname === "/wishlist";
  const isOrdersActive = pathname === "/orders";
  const isProfileActive = pathname === "/profile";

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();

      closeMobileMenu();
      toast.success("Logged out successfully");

      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    }
  };

  const dashboardLink =
    role === "admin"
      ? "/admin"
      : role === "seller"
        ? "/seller"
        : "/dashboard/user";

  const dashboardLabel =
    role === "admin"
      ? "Admin Dashboard"
      : role === "seller"
        ? "Seller Dashboard"
        : "Dashboard";

  const dashboardActive =
    pathname === dashboardLink ||
    pathname.startsWith(`${dashboardLink}/`);

  const navigationItems = [
    ...homepageData.navigation,
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 lg:px-8">
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <ShoppingBag size={23} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-[#102A56]">
            Beche<span className="text-[#2563EB]">daw</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {navigationItems.map((item) => {
            const isActive =
              item.href === pathname ||
              (item.href === "/contact" && pathname.startsWith("/contact"));

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`text-sm font-semibold transition ${
                  isActive
                    ? "text-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          {!isPending && (
            <>
              {isLoggedIn ? (
                <>
                  {canUseWishlist && (
                    <Link
                      href="/wishlist"
                      className={`relative flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                        isWishlistActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                      }`}
                    >
                      <Heart
                        size={19}
                        fill={isWishlistActive ? "currentColor" : "none"}
                      />
                      Wishlist

                      {wishlist.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-xs font-bold text-white">
                          {wishlist.length}
                        </span>
                      )}
                    </Link>
                  )}

                  {canUseWishlist && (
                    <Link
                      href="/orders"
                      className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                        isOrdersActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                      }`}
                    >
                      <ClipboardList size={18} />
                      My Orders
                    </Link>
                  )}

                  <Link
                    href={dashboardLink}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      dashboardActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                    }`}
                  >
                    <LayoutDashboard size={18} />
                    {dashboardLabel}
                  </Link>

                  <Link
                    href="/profile"
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      isProfileActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                    }`}
                  >
                    <CircleUserRound size={18} />
                    Profile
                  </Link>

                  <div className="max-w-36 truncate text-sm font-semibold text-gray-700">
                    {user?.name || user?.email}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    className="rounded-lg border border-blue-600 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    Register
                  </Link>

                  <Link
                    href="/login"
                    className="flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <Store size={17} />
                    Sell product
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 lg:hidden"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-gray-100 bg-white px-5 py-5 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navigationItems.map((item) => {
              const isActive = item.href === pathname;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {!isPending && (
              <>
                {canUseWishlist && (
                  <>
                    <Link
                      href="/wishlist"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      <span className="flex items-center gap-2">
                        <Heart size={18} />
                        Wishlist
                      </span>

                      {wishlist.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-xs font-bold text-white">
                          {wishlist.length}
                        </span>
                      )}
                    </Link>

                    <Link
                      href="/orders"
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                        isOrdersActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <ClipboardList size={18} />
                      My Orders
                    </Link>
                  </>
                )}

                <div className="my-2 border-t border-gray-100" />

                {isLoggedIn ? (
                  <>
                    <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4">
                      <UserCircle size={25} className="text-blue-600" />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">
                          {user?.name || "Account"}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                          {user?.email}
                        </p>

                        <p className="mt-1 text-xs font-semibold capitalize text-blue-600">
                          {role}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={dashboardLink}
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                        dashboardActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <LayoutDashboard size={18} />
                      {dashboardLabel}
                    </Link>

                    <Link
                      href="/profile"
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                        isProfileActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <CircleUserRound size={18} />
                      Profile
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={closeMobileMenu}
                      className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Log in
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMobileMenu}
                      className="rounded-lg border border-blue-600 px-4 py-3 text-center text-sm font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      Register
                    </Link>

                    <Link
                      href="/login"
                      onClick={closeMobileMenu}
                      className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Store size={17} />
                      Sell product
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
