"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquare, Plus, Send } from "lucide-react";
import { useAdvancedStore } from "@/lib/advanced-store";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDateTime } from "@/lib/utils";

export default function MessagesPage() {
  const { sellers } = useStore();
  const { conversations, sendChatMessage, createConversation } = useAdvancedStore();
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [newPeer, setNewPeer] = useState(sellers[0]?.id ?? "");
  const [showNew, setShowNew] = useState(false);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    sendChatMessage(active.id, draft);
    setDraft("");
  }

  function handleStartNew() {
    const seller = sellers.find((s) => s.id === newPeer);
    if (!seller) return;
    const id = createConversation(
      `${seller.name} · ${seller.farmOrBusiness}`,
      seller.type,
      `Hello ${seller.name}, I would like to enquire about your current mango harvest availability.`
    );
    setActiveId(id);
    setShowNew(false);
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orchard-200/70 pb-5">
        <div>
          <Badge tone="green" className="mb-2">
            <MessageSquare className="h-3 w-3" /> Private Buyer–Seller Messaging
          </Badge>
          <h1 className="text-3xl font-extrabold text-orchard-900">Messages & Enquiries</h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            Coordinate harvest dates, carton specs, bulk rates, and dispatch timing directly.
          </p>
        </div>

        <button type="button" onClick={() => setShowNew((v) => !v)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" />
          New Conversation
        </button>
      </div>

      {showNew && (
        <div className="mt-4 card flex flex-wrap items-center gap-3 p-4">
          <select
            value={newPeer}
            onChange={(e) => setNewPeer(e.target.value)}
            className="input w-auto flex-1 text-sm"
          >
            {sellers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.farmOrBusiness} ({s.type})
              </option>
            ))}
          </select>
          <button type="button" onClick={handleStartNew} className="btn-mango text-xs">
            Start Chat
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversation list */}
        <aside className="card overflow-hidden lg:col-span-4">
          <div className="border-b border-orchard-100 bg-orchard-50/70 px-4 py-3 text-xs font-bold uppercase tracking-wider text-orchard-800">
            Conversations ({conversations.length})
          </div>
          <div className="divide-y divide-orchard-100">
            {conversations.map((c) => {
              const last = c.messages[c.messages.length - 1];
              const isSelected = active?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={cn(
                    "w-full px-4 py-3.5 text-left transition",
                    isSelected ? "bg-orchard-50" : "hover:bg-orchard-50/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-orchard-900">{c.peerName}</p>
                    {c.unread > 0 && (
                      <span className="rounded-full bg-mango-400 px-2 py-0.5 text-[10px] font-bold text-orchard-950">
                        {c.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold capitalize text-orchard-700">{c.peerRole}</p>
                  {last && (
                    <p className="mt-1 truncate text-xs text-orchard-900/60">{last.body}</p>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat window */}
        <section className="card flex min-h-[440px] flex-col overflow-hidden lg:col-span-8">
          {active ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orchard-100 bg-orchard-50/50 px-5 py-3.5">
                <div>
                  <p className="text-sm font-bold text-orchard-900">{active.peerName}</p>
                  {active.listingTitle && (
                    <p className="text-xs text-orchard-900/60">
                      Topic:{" "}
                      {active.listingId ? (
                        <Link
                          href={`/listings/${active.listingId}`}
                          className="font-semibold text-orchard-700 hover:underline"
                        >
                          {active.listingTitle}
                        </Link>
                      ) : (
                        active.listingTitle
                      )}
                    </p>
                  )}
                </div>
                <Badge tone="green">Demo Sync · API Ready</Badge>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn("flex", m.sender === "me" ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                        m.sender === "me"
                          ? "bg-orchard-700 text-white"
                          : "border border-orchard-100 bg-orchard-50 text-orchard-900"
                      )}
                    >
                      <p className="leading-relaxed">{m.body}</p>
                      <p
                        className={cn(
                          "mt-1 text-[10px]",
                          m.sender === "me" ? "text-orchard-200" : "text-orchard-900/45"
                        )}
                      >
                        {m.senderName} · {formatDateTime(m.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className="flex gap-2.5 border-t border-orchard-100 bg-white p-4"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message about price, grading, or dispatch…"
                  className="input flex-1"
                />
                <button type="submit" className="btn-primary px-5">
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10 text-sm text-orchard-900/55">
              Select or start a conversation to begin messaging.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
