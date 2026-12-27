import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row">
          <div className="max-w-sm">
            <Link href="/" className="text-2xl font-extrabold text-[#102A56]">
              Beche<span className="text-blue-600">daw</span>
            </Link>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Your community marketplace to discover great deals and give
              pre-loved products a new home.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <h3 className="font-bold text-[#102A56]">Marketplace</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="/products" className="hover:text-blue-600">
                  Explore products
                </Link>
                <Link href="/#categories" className="hover:text-blue-600">
                  Categories
                </Link>
                <Link href="/login" className="hover:text-blue-600">
                  Sell an item
                </Link>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-[#102A56]">Account</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="/login" className="hover:text-blue-600">
                  Log in
                </Link>
                <Link href="/register" className="hover:text-blue-600">
                  Register
                </Link>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-[#102A56]">Support</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="/#about" className="hover:text-blue-600">
                  About us
                </Link>
                <Link href="/#about" className="hover:text-blue-600">
                  How it works
                </Link>
                <Link href="/contact" className="hover:text-blue-600">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6 text-center text-xs text-gray-400 sm:text-left">
          © 2026 Bechedaw. All rights reserved.
        </div>
      </div>
    </footer>
  );
}