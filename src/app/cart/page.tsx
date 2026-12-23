"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { items, subtotal, totalItems, removeFromCart, clearCart } = useCart();

  const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD")}`;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/products"
            className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Continue shopping
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <ShoppingBag size={30} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                Your cart is empty
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Explore products and add something you like.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Explore Products
                <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h2 className="font-bold text-slate-900">
                    Cart Items
                  </h2>

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-sm font-semibold text-red-500 transition hover:text-red-700"
                  >
                    Clear cart
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-24">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="96px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-400">
                            <ShoppingBag size={28} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.id}`}
                          className="line-clamp-2 font-bold text-slate-900 transition hover:text-blue-600"
                        >
                          {item.title}
                        </Link>

                        <p className="mt-2 text-sm text-slate-500">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-2 font-extrabold text-blue-600">
                          {formatPrice(item.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.title} from cart`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl text-red-500 transition hover:bg-red-50 sm:self-center"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Order Summary
                </h2>

                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Items ({totalItems})</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Delivery</span>
                    <span className="font-semibold">Calculated at checkout</span>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex justify-between text-base font-extrabold text-slate-900">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>

                <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                  Your order will be processed securely through Bechedaw.
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}