"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Send, X } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  id: string;
  name: string;
  price: number;
  unit?: string;
  stock: number;
};

type Message = { role: "user" | "model"; text: string; products?: Product[] };

const suggestions = [
  "এক সপ্তাহের বাজারের list দাও",
  "What do I need for a fruit salad?",
  "কোন কোন product এ offer আছে?",
];

function Chat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, error, open]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/manager")) {
    return null;
  }

  const send = async (text: string) => {
    if (!text.trim() || loading) return;

    const history: Message[] = [
      ...messages,
      { role: "user", text: text.trim() },
    ];
    setMessages(history);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, text }) => ({ role, text })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || "Something went wrong.");

      setMessages([
        ...history,
        { role: "model", text: data.reply, products: data.products },
      ]);
    } catch (err) {
      // ব্যর্থ প্রশ্নটা আবার পাঠানোর জন্য input-এ রাখা হয়
      setMessages(messages);
      setInput(text);
      setError(
        err instanceof TypeError
          ? "Could not reach the server. Please try again."
          : (err as Error).message,
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open AI grocery assistant"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white shadow-lg hover:bg-green-700"
      >
        <Bot size={28} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex h-[32rem] max-h-[80vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between bg-green-600 px-4 py-3 text-white">
        <p className="flex items-center gap-2 font-semibold">
          <Bot size={20} /> Grocery Assistant
        </p>
        <button onClick={() => setOpen(false)} aria-label="Close assistant">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4 text-sm">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-gray-600">
              Hi! What would you like to shop for?
            </p>
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="block rounded-lg border border-green-200 bg-white px-3 py-2 text-left text-green-700 hover:bg-green-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <p
              className={`inline-block max-w-[90%] whitespace-pre-wrap rounded-xl px-3 py-2 text-left ${
                m.role === "user"
                  ? "bg-green-600 text-white"
                  : "border border-gray-100 bg-white text-gray-800"
              }`}
            >
              {m.text}
            </p>
            {m.products?.map((p) => (
              <Link
                key={p.id}
                href={`/shop/${p.id}`}
                onClick={() => setOpen(false)}
                className="mt-2 flex justify-between gap-3 rounded-lg border border-green-200 bg-white px-3 py-2 hover:bg-green-50"
              >
                <span className="font-semibold text-gray-900">
                  {p.name}
                  {p.stock <= 0 && (
                    <span className="ml-2 text-xs text-red-500">
                      Out of stock
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-green-700">
                  ৳{p.price.toFixed(2)}
                  {p.unit ? ` / ${p.unit}` : ""}
                </span>
              </Link>
            ))}
          </div>
        ))}

        {loading && <p className="animate-pulse text-gray-500">Thinking...</p>}
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-red-600">{error}</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex gap-2 border-t p-3"
      >
        <input
          value={input}
          maxLength={1000}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about groceries..."
          className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-green-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send"
          className="rounded-lg bg-green-600 px-3 text-white disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export default function AiAssistant() {
  return (
    <Suspense fallback={null}>
      <Chat />
    </Suspense>
  );
}
