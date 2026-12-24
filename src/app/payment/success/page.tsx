"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShoppingBag, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";

export default function PaymentSuccessPage() {
  const { clearCart } = useCart();
  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    clearCart();
    setTransactionId(
      new URLSearchParams(window.location.search).get("transactionId") || ""
    );
  }, [clearCart]);

  return (
    <>
      <Navbar />
      <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto text-green-500" size={64} />
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Payment Successful!
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your payment has been verified successfully. Thank you for shopping
            with Bechedaw.
          </p>

          {transactionId && (
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-left">
              <p className="text-xs font-semibold text-slate-500">
                Transaction ID
              </p>
              <p className="mt-1 break-all text-sm font-bold text-slate-800">
                {transactionId}
              </p>
            </div>
          )}

          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            Continue Shopping
            <ArrowRight size={17} />
          </Link>

          <Link
            href="/"
            className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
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