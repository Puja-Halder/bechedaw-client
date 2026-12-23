
"use client";

import { Suspense, type ReactNode } from "react";
import { WishlistProvider } from "@/context/WishlistContext";

export default function WishlistProviderWrapper({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <WishlistProvider>
        {children}
      </WishlistProvider>
    </Suspense>
  );
}
