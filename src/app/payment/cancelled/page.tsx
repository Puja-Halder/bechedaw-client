"use client";

import Link from "next/link";
import { Ban, ArrowLeft, ShoppingBag } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PaymentCancelledPage() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Ban className="mx-auto text-amber-500" size={64} />
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Payment Cancelled
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            You cancelled the payment process. Your payment was not completed.
            You can return to your cart and try again.
          </p>

          <Link
            href="/cart"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={17} />
            Return to Cart
          </Link>

          <Link
            href="/"
            className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ShoppingBag size={16} />
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}