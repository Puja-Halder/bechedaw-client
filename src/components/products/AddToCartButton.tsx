"use client";

import { ShoppingCart, Check } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";

interface AddToCartButtonProps {
  product: {
    id: string;
    title: string;
    price: number;
    image: string;
    sellerId: string;
  };
}

export default function AddToCartButton({
  product,
}: AddToCartButtonProps) {
  const { addToCart, isInCart } = useCart();

  const added = isInCart(product.id);

  const handleAddToCart = () => {
    if (!product.sellerId) {
      toast.error("Seller information is unavailable.");
      return;
    }

    addToCart({
      id: product.id,
      title: product.title,
      slug: product.id,
      price: product.price,
      image: product.image,
      sellerId: product.sellerId,
    });

    toast.success("Product added to your cart.");
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
    >
      {added ? <Check size={18} /> : <ShoppingCart size={18} />}
      {added ? "Add Another" : "Add to Cart"}
    </button>
  );
}