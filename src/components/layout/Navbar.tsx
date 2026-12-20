
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, Store, X } from "lucide-react";
import homepageData from "@/data/homepage.json";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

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
          {homepageData.navigation.map((item) => {
            const isActive = item.href === pathname;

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
            {homepageData.navigation.map((item) => {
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

            <div className="my-2 border-t border-gray-100" />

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
          </div>
        </nav>
      )}
    </header>
  );
}
