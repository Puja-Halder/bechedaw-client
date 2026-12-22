"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";
import { getCategories } from "@/services/category.service";
import type { Category } from "@/types/category";

type ListingCondition = "new" | "like-new" | "good" | "fair";

type ImageUploadItem = {
  id: string;
  file: File;
  previewUrl: string;
  url: string | null;
  status: "uploading" | "uploaded" | "error";
  error?: string;
};

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return fallback;
};

export default function CreateListingPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role;
  const sellerStatus = user?.sellerStatus;
  const isBlocked = user?.isBlocked;

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState<ListingCondition>("good");
  const [imageItems, setImageItems] = useState<ImageUploadItem[]>([]);
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");

  const imageItemsRef = useRef<ImageUploadItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  imageItemsRef.current = imageItems;

  useEffect(() => {
    return () => {
      imageItemsRef.current.forEach((image) => {
        URL.revokeObjectURL(image.previewUrl);
      });
    };
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (!isPending && session && role !== "seller") {
      router.replace("/");
    }
  }, [isPending, session, role, router]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch {
        toast.error("Unable to load product categories.");
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, []);

  const uploadImage = async (image: ImageUploadItem) => {
    setImageItems((current) =>
      current.map((item) =>
        item.id === image.id
          ? { ...item, status: "uploading", error: undefined }
          : item
      )
    );

    const formData = new FormData();
    formData.append("image", image.file);

    try {
      const response = await api.post("/api/uploads/image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const imageUrl = response.data?.data?.url;

      if (typeof imageUrl !== "string" || !imageUrl) {
        throw new Error("The server did not return an image URL.");
      }

      setImageItems((current) =>
        current.map((item) =>
          item.id === image.id
            ? {
                ...item,
                url: imageUrl,
                status: "uploaded",
                error: undefined,
              }
            : item
        )
      );

      toast.success(`${image.file.name} uploaded successfully.`);
    } catch (error: unknown) {
      const message = getErrorMessage(
        error,
        "Unable to upload image. Please try again."
      );

      setImageItems((current) =>
        current.map((item) =>
          item.id === image.id
            ? {
                ...item,
                url: null,
                status: "error",
                error: message,
              }
            : item
        )
      );

      toast.error(message);
    }
  };

  const handleImageSelection = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length === 0) {
      return;
    }

    const remainingSlots = MAX_IMAGES - imageItems.length;

    if (remainingSlots <= 0) {
      toast.error("You can upload a maximum of 8 images.");
      event.target.value = "";
      return;
    }

    const acceptedImages: ImageUploadItem[] = [];

    for (const file of selectedFiles) {
      if (acceptedImages.length >= remainingSlots) {
        toast.error("You can upload a maximum of 8 images.");
        break;
      }

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Only JPEG, PNG, and WebP are allowed.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name}: Image size must not exceed 5 MB.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);

      acceptedImages.push({
        id: crypto.randomUUID(),
        file,
        previewUrl,
        url: null,
        status: "uploading",
      });
    }

    if (acceptedImages.length > 0) {
      setImageItems((current) => [...current, ...acceptedImages]);

      acceptedImages.forEach((image) => {
        void uploadImage(image);
      });
    }

    event.target.value = "";
  };

  const removeImage = (id: string) => {
    const image = imageItems.find((item) => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.previewUrl);
    }

    setImageItems((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const retryUpload = (image: ImageUploadItem) => {
    void uploadImage(image);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error("Please enter the product title and description.");
      return;
    }

    if (!category) {
      toast.error("Please select a product category.");
      return;
    }

    if (Number(price) <= 0 || !Number.isFinite(Number(price))) {
      toast.error("Please enter a valid product price.");
      return;
    }

    if (
      originalPrice &&
      (!Number.isFinite(Number(originalPrice)) ||
        Number(originalPrice) <= Number(price))
    ) {
      toast.error("Original price must be greater than the selling price.");
      return;
    }

    if (imageItems.length === 0) {
      toast.error("Please upload at least one product image.");
      return;
    }

    if (imageItems.some((image) => image.status === "uploading")) {
      toast.error("Please wait until all images finish uploading.");
      return;
    }

    if (imageItems.some((image) => image.status === "error")) {
      toast.error("Please retry or remove images that failed to upload.");
      return;
    }

    const validImages = imageItems
      .filter(
        (image): image is ImageUploadItem & { url: string } =>
          image.status === "uploaded" && Boolean(image.url)
      )
      .map((image) => image.url);

    if (validImages.length === 0) {
      toast.error("Please upload at least one product image.");
      return;
    }

    if (!division.trim() || !district.trim() || !area.trim()) {
      toast.error("Please complete all location fields.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/api/listings", {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        ...(originalPrice ? { originalPrice: Number(originalPrice) } : {}),
        category,
        condition,
        images: validImages,
        location: {
          division: division.trim(),
          district: district.trim(),
          area: area.trim(),
        },
      });

      toast.success(
        response.data.message || "Listing submitted for admin review."
      );

      router.push("/seller");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to create listing. Please try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session || role !== "seller") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
      </main>
    );
  }

  if (isBlocked || sellerStatus !== "approved") {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <Navbar />
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-16">
          <div className="w-full rounded-xl border border-amber-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold text-gray-900">
              {isBlocked ? "Account restricted" : "Seller approval pending"}
            </h1>
            <p className="mt-3 text-sm leading-7 text-gray-600">
              {isBlocked
                ? "Your account has been blocked. Please contact the administrator."
                : "Your seller account must be approved by an administrator before you can create listings."}
            </p>
            <Link
              href="/seller"
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to seller dashboard
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 lg:px-8">
        <Link
          href="/seller"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to seller dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Create a product listing
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Provide accurate product details to help buyers find your product.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Basic information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Tell buyers what you are selling.
              </p>
            </div>

            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-semibold text-gray-700">
                Product title *
              </label>
              <input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                minLength={5}
                maxLength={150}
                placeholder="Example: Samsung Galaxy S23 Ultra"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block text-sm font-semibold text-gray-700">
                Product description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
                minLength={20}
                maxLength={3000}
                rows={5}
                placeholder="Describe your product, its features, condition, and any important details."
                className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="category" className="mb-2 block text-sm font-semibold text-gray-700">
                Product category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
                disabled={categoriesLoading}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              >
                <option value="">
                  {categoriesLoading ? "Loading categories..." : "Select a category"}
                </option>
                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Pricing and condition
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Set your selling price and describe the product condition.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="mb-2 block text-sm font-semibold text-gray-700">
                  Selling price (৳) *
                </label>
                <input
                  id="price"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="5000"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="originalPrice" className="mb-2 block text-sm font-semibold text-gray-700">
                  Original price (৳)
                </label>
                <input
                  id="originalPrice"
                  type="number"
                  min="1"
                  step="0.01"
                  value={originalPrice}
                  onChange={(event) => setOriginalPrice(event.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="condition" className="mb-2 block text-sm font-semibold text-gray-700">
                Product condition *
              </label>
              <select
                id="condition"
                value={condition}
                onChange={(event) => setCondition(event.target.value as ListingCondition)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="new">Brand new</option>
                <option value="like-new">Like new</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          <section className="space-y-5">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <ImagePlus size={20} />
                Product images
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Upload up to 8 images. JPEG, PNG and WebP formats are supported.
                Maximum 5 MB per image.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageSelection}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageItems.length >= MAX_IMAGES || submitting}
              className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImagePlus size={32} className="text-blue-600" />
              <span className="mt-3 text-sm font-semibold text-blue-700">
                Select product images
              </span>
              <span className="mt-1 text-xs text-gray-500">
                Choose multiple images from your device
              </span>
              <span className="mt-2 text-xs font-medium text-blue-600">
                {imageItems.length} / {MAX_IMAGES} images selected
              </span>
            </button>

            {imageItems.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {imageItems.map((image, index) => (
                  <div
                    key={image.id}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                  >
                    <div className="relative aspect-square bg-gray-100">
                      <img
                        src={image.previewUrl}
                        alt={`Product image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        disabled={submitting}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>

                      {image.status === "uploading" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 text-white">
                          <LoaderCircle size={26} className="animate-spin" />
                          <span className="mt-2 text-xs font-semibold">
                            Uploading...
                          </span>
                        </div>
                      )}

                      {image.status === "uploaded" && (
                        <div className="absolute bottom-2 left-2 rounded-full bg-green-600 px-2 py-1 text-xs font-semibold text-white">
                          Uploaded
                        </div>
                      )}

                      {image.status === "error" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 px-2 text-center text-white">
                          <span className="text-xs font-semibold">
                            Upload failed
                          </span>
                          <button
                            type="button"
                            onClick={() => retryUpload(image)}
                            disabled={submitting}
                            className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-600 disabled:opacity-50"
                          >
                            <RotateCcw size={13} />
                            Retry
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-2">
                      <p className="truncate text-xs font-medium text-gray-700">
                        {image.file.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {(image.file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {imageItems.length === 0 && (
              <p className="text-center text-sm text-gray-400">
                No product images selected yet.
              </p>
            )}
          </section>

          <div className="border-t border-gray-100" />

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Product location
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Tell buyers where the product is located.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="division" className="mb-2 block text-sm font-semibold text-gray-700">
                  Division *
                </label>
                <input
                  id="division"
                  required
                  value={division}
                  onChange={(event) => setDivision(event.target.value)}
                  placeholder="Example: Dhaka"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="district" className="mb-2 block text-sm font-semibold text-gray-700">
                  District *
                </label>
                <input
                  id="district"
                  required
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  placeholder="Example: Faridpur"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="area" className="mb-2 block text-sm font-semibold text-gray-700">
                Area / Local address *
              </label>
              <input
                id="area"
                required
                value={area}
                onChange={(event) => setArea(event.target.value)}
                placeholder="Example: New Market"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </section>

          <div className="rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Your listing will be submitted for administrator review. It will
            appear in the public marketplace only after approval.
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/seller"
              className="rounded-lg border border-gray-200 px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                categoriesLoading ||
                categories.length === 0 ||
                imageItems.length === 0 ||
                imageItems.some((image) => image.status !== "uploaded")
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <LoaderCircle size={18} className="animate-spin" />
              )}
              {submitting ? "Submitting..." : "Submit for review"}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}