
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";

type ApplicationStatus = "pending" | "approved" | "rejected";
type StatusFilter = "all" | ApplicationStatus;

interface Applicant {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  sellerStatus?: string;
}

interface SellerApplication {
  _id: string;
  user: Applicant;
  shopName: string;
  shopDescription: string;
  phone: string;
  address: string;
  status: ApplicationStatus;
  adminNote: string;
  createdAt: string;
}

interface ApplicationsResponse {
  success: boolean;
  message: string;
  data: {
    applications: SellerApplication[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

const filters: StatusFilter[] = [
  "all",
  "pending",
  "approved",
  "rejected",
];

export default function SellerApplicationsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  const user = session?.user as
    | { role?: string; isBlocked?: boolean }
    | undefined;

  const fetchApplications = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get<ApplicationsResponse>(
        "/api/admin/seller-applications",
        {
          params: {
            ...(status !== "all" ? { status } : {}),
            page,
            limit: 10,
          },
        }
      );

      setApplications(response.data.data.applications);
      setTotal(response.data.data.pagination.total);
      setTotalPages(
        Math.max(1, response.data.data.pagination.totalPages)
      );
    } catch (error) {
      console.error("Failed to load seller applications:", error);
      toast.error("Failed to load seller applications.");
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    if (isPending || !session || user?.role !== "admin" || user?.isBlocked) {
      return;
    }

    fetchApplications();
  }, [
    isPending,
    session,
    user?.role,
    user?.isBlocked,
    fetchApplications,
  ]);

  const handleReview = async (
    applicationId: string,
    reviewStatus: "approved" | "rejected"
  ) => {
    const note = adminNotes[applicationId] || "";

    if (
      reviewStatus === "rejected" &&
      !note.trim()
    ) {
      toast.error("Please provide a reason for rejection.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${reviewStatus} this seller application?`
    );

    if (!confirmed) return;

    setActionId(applicationId);

    try {
      await api.patch(
        `/api/admin/seller-applications/${applicationId}`,
        {
          status: reviewStatus,
          adminNote: note,
        }
      );

      toast.success(
        reviewStatus === "approved"
          ? "Seller application approved successfully."
          : "Seller application rejected successfully."
      );

      setAdminNotes((previous) => {
        const updated = { ...previous };
        delete updated[applicationId];
        return updated;
      });

      await fetchApplications();
    } catch (error) {
      console.error("Failed to review application:", error);
      toast.error("Failed to review seller application.");
    } finally {
      setActionId(null);
    }
  };

  if (
    isPending ||
    !session ||
    user?.role !== "admin" ||
    user?.isBlocked
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link
            href="/admin"
            className="flex items-center gap-2 font-semibold text-gray-700 transition hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <span className="text-xl font-extrabold text-[#102A56]">
            Beche<span className="text-blue-600">daw</span>
            <span className="ml-2 text-sm font-semibold text-gray-500">
              Admin
            </span>
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <ClipboardList size={18} />
              Seller Management
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900">
              Seller Applications
            </h1>

            <p className="mt-2 text-gray-600">
              Review applications and manage seller approvals.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => {
                setStatus(filter);
                setPage(1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                status === filter
                  ? "bg-blue-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {filter === "all" ? "All Applications" : filter}
            </button>
          ))}
        </div>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Total {status === "all" ? "applications" : `${status} applications`}
          </p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{total}</p>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle
              size={36}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <ClipboardList
              size={42}
              className="mx-auto text-gray-300"
            />
            <h2 className="mt-4 text-lg font-bold text-gray-800">
              No applications found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              There are no {status === "all" ? "" : `${status} `}
              seller applications to display.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((application) => (
              <article
                key={application._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {application.shopName}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Submitted{" "}
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      application.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : application.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-gray-800">
                      Applicant Information
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <span className="font-semibold text-gray-800">
                          Name:
                        </span>{" "}
                        {application.user?.name || "Not available"}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">
                          Email:
                        </span>{" "}
                        {application.user?.email || "Not available"}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">
                          Phone:
                        </span>{" "}
                        {application.phone}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">
                          Account role:
                        </span>{" "}
                        {application.user?.role || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 text-sm font-bold text-gray-800">
                      Shop Information
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <span className="font-semibold text-gray-800">
                          Address:
                        </span>{" "}
                        {application.address}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">
                          Description:
                        </span>
                      </p>
                      <p className="leading-6">
                        {application.shopDescription}
                      </p>
                    </div>
                  </div>
                </div>

                {application.status === "pending" && (
                  <div className="mt-6 border-t border-gray-100 pt-5">
                    <label
                      htmlFor={`note-${application._id}`}
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Admin Note / Rejection Reason
                    </label>

                    <textarea
                      id={`note-${application._id}`}
                      value={adminNotes[application._id] || ""}
                      onChange={(event) =>
                        setAdminNotes((previous) => ({
                          ...previous,
                          [application._id]: event.target.value,
                        }))
                      }
                      rows={3}
                      maxLength={1000}
                      placeholder="Add a note or explain why the application is rejected..."
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          handleReview(application._id, "approved")
                        }
                        disabled={actionId !== null}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionId === application._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle size={17} />
                        )}
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handleReview(application._id, "rejected")
                        }
                        disabled={actionId !== null}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {application.adminNote && (
                  <div className="mt-5 rounded-lg bg-gray-50 p-4">
                    <p className="text-sm font-semibold text-gray-800">
                      Admin Note
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {application.adminNote}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((previous) => previous - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
