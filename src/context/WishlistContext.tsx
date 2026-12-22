"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type WishlistContextType = {
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
};

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

const WISHLIST_STORAGE_KEY = "bechedaw-wishlist";

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();

  const userId = session?.user?.id;
  const role = session?.user?.role;

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  const storageKey = userId
    ? `${WISHLIST_STORAGE_KEY}-${userId}`
    : null;

  useEffect(() => {
    if (isPending) return;

    if (!userId || role !== "user" || !storageKey) {
      setWishlist([]);
      setLoadedUserId(null);
      return;
    }

    try {
      const savedWishlist = localStorage.getItem(storageKey);

      if (savedWishlist) {
        const parsedWishlist: unknown = JSON.parse(savedWishlist);

        if (
          Array.isArray(parsedWishlist) &&
          parsedWishlist.every(
            (id) =>
              typeof id === "string" &&
              /^[a-fA-F0-9]{24}$/.test(id)
          )
        ) {
          setWishlist([...new Set(parsedWishlist)]);
        } else {
          setWishlist([]);
          localStorage.removeItem(storageKey);
        }
      } else {
        setWishlist([]);
      }
    } catch {
      setWishlist([]);
      localStorage.removeItem(storageKey);
    }

    setLoadedUserId(userId);
  }, [userId, role, isPending, storageKey]);

  useEffect(() => {
    if (
      isPending ||
      role !== "user" ||
      !userId ||
      !storageKey ||
      loadedUserId !== userId
    ) {
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(wishlist)
    );
  }, [wishlist, userId, role, isPending, storageKey, loadedUserId]);

  const toggleWishlist = (productId: string) => {
    if (isPending) {
      toast.error("Please wait while your account loads.");
      return;
    }

    if (!session) {
      toast.error("Please log in to use your wishlist.");
      return;
    }

    if (role !== "user") {
      toast.error("Wishlist is available only for buyers.");
      return;
    }

    if (loadedUserId !== userId) {
      toast.error("Your wishlist is still loading.");
      return;
    }

    if (!/^[a-fA-F0-9]{24}$/.test(productId)) {
      toast.error("Invalid product ID.");
      return;
    }

    const alreadyWishlisted = wishlist.includes(productId);

    if (alreadyWishlisted) {
      setWishlist((current) =>
        current.filter((id) => id !== productId)
      );

      toast.success("Product removed from wishlist.");
    } else {
      setWishlist((current) => [...current, productId]);

      toast.success("Product added to wishlist.");
    }
  };

  const isWishlisted = (productId: string) => {
    if (
      isPending ||
      role !== "user" ||
      !userId ||
      loadedUserId !== userId
    ) {
      return false;
    }

    return wishlist.includes(productId);
  };

  const availableWishlist =
    !isPending &&
    role === "user" &&
    userId &&
    loadedUserId === userId
      ? wishlist
      : [];

  return (
    <WishlistContext.Provider
      value={{
        wishlist: availableWishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used within a WishlistProvider"
    );
  }

  return context;
}