"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MessageSquare, Send, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please complete all fields.");
      return;
    }

    setLoading(true);

    const subject = encodeURIComponent(formData.subject);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    );

    window.location.href = `mailto:pujahalderpiya@gmail.com?subject=${subject}&body=${body}`;

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="mb-10 text-center">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Get in touch
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-[#102A56] sm:text-4xl">
            Contact Bechedaw
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-gray-500">
            Have a question about buying, selling, or using our marketplace?
            We would love to hear from you.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-5">
          <div className="space-y-6 md:col-span-2">
            <div className="rounded-2xl bg-[#102A56] p-7 text-white shadow-sm">
              <MessageSquare size={30} className="mb-5 text-blue-300" />

              <h2 className="text-xl font-bold">Let's talk</h2>

              <p className="mt-3 text-sm leading-6 text-blue-100">
                Contact us if you need help with your account, an order, a
                listing, or any other marketplace-related question.
              </p>

              <div className="mt-8 border-t border-white/20 pt-6">
                <div className="flex items-start gap-3">
                  <Mail size={20} className="mt-1 shrink-0 text-blue-300" />

                  <div>
                    <p className="text-sm font-semibold">Email us</p>

                    <a
                      href="mailto:pujahalderpiya@gmail.com"
                      className="mt-2 block break-all text-sm text-blue-200 transition hover:text-white"
                    >
                      pujahalderpiya@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6">
              <h3 className="font-bold text-[#102A56]">
                How can we help?
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-gray-500">
                <li>• Buying and order-related questions</li>
                <li>• Selling and listing assistance</li>
                <li>• Account and registration support</li>
                <li>• Reporting a marketplace issue</li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm md:col-span-3 sm:p-9">
            <h2 className="text-2xl font-bold text-[#102A56]">
              Send us a message
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Fill out the form below to contact our support team.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Your name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is your message about?"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />
                {loading ? "Opening email..." : "Send Message"}
              </button>

              <p className="text-center text-xs text-gray-400">
                Your default email application will open with your message
                prepared.
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}