"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistButton({
  productId,
}: {
  productId: string;
}) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(productId);

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(productId)}
      aria-label={
        wishlisted ? "Remove from wishlist" : "Add to wishlist"
      }
      aria-pressed={wishlisted}
      className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold transition ${
        wishlisted
          ? "border-blue-200 bg-blue-50 text-blue-600"
          : "border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600"
      }`}
    >
      <Heart
        size={18}
        fill={wishlisted ? "currentColor" : "none"}
      />
      {wishlisted ? "Remove from wishlist" : "Add to wishlist"}
    </button>
  );
}