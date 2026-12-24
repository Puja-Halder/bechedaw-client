"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  Bot,
  MessageCircle,
  X,
  Send,
  LoaderCircle,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import api from "@/lib/api";

interface AssistantProduct {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  category: string;
  condition: string;
  location: string;
  image: string;
  slug: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  products?: AssistantProduct[];
}

const AssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! Welcome to Bechedaw. I'm your shopping assistant. Ask me about products, prices, categories or anything about our marketplace!",
    },
  ]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) {
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: trimmedQuestion,
      },
    ]);

    setQuestion("");
    setIsLoading(true);

    try {
      const response = await api.post("/api/assistant", {
        question: trimmedQuestion,
      });

      const result = response.data?.data;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result?.answer || "Sorry, I couldn't generate a response.",
          products: result?.products || [],
        },
      ]);
    } catch (error: unknown) {
      let errorMessage =
        "Sorry, something went wrong. Please try again later.";

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const responseError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        errorMessage =
          responseError.response?.data?.message || errorMessage;
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD")}`;

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-24 right-4 z-[100] flex h-[min(650px,calc(100dvh-130px))] w-[calc(100%-32px)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:right-6">
          <div className="flex items-center justify-between bg-blue-700 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <Bot size={23} />
              </div>

              <div>
                <h2 className="font-semibold">Bechedaw Assistant</h2>
                <p className="text-xs text-blue-100">
                  Your smart shopping companion
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="rounded-full p-2 transition hover:bg-white/15"
            >
              <X size={21} />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-blue-700 text-white"
                      : "rounded-bl-sm border border-gray-100 bg-white text-gray-800 shadow-sm"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-700">
                      <Sparkles size={14} />
                      Bechedaw Assistant
                    </div>
                  )}

                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>

                  {message.products && message.products.length > 0 && (
                    <div className="mt-3 space-y-3">
                      <p className="text-xs font-semibold text-gray-600">
                        Matching products
                      </p>

                      {message.products.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex gap-3 rounded-xl border border-gray-200 bg-white p-2.5 text-gray-800 transition hover:border-blue-400 hover:bg-blue-50"
                        >
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.title}
                              className="h-16 w-16 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                              <Bot size={24} className="text-gray-400" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-semibold">
                              {product.title}
                            </p>

                            <p className="mt-1 font-bold text-blue-700">
                              {formatPrice(product.price)}
                            </p>

                            <p className="mt-1 text-xs capitalize text-gray-500">
                              {product.condition} · {product.category}
                            </p>

                            <p className="mt-1 truncate text-xs text-gray-500">
                              {product.location}
                            </p>

                            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                              View product
                              <ExternalLink size={12} />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-blue-700"
                  />
                  Finding an answer...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-gray-200 bg-white p-3"
          >
            <input
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask about products..."
              maxLength={1000}
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />

            <button
              type="submit"
              disabled={!question.trim() || isLoading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {isLoading ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        className="fixed bottom-5 right-4 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-white shadow-xl transition hover:scale-105 hover:bg-blue-800 sm:right-6"
      >
        {isOpen ? (
          <X size={25} />
        ) : (
          <MessageCircle size={26} />
        )}
      </button>
    </>
  );
};

export default AssistantWidget;