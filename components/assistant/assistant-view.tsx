"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Eraser, Sparkles, Square } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildContext } from "@/lib/assistant-context";
import { cn, uid } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Markdown } from "./markdown";

const suggestions = [
  "Plan my day around my calendar",
  "What should I focus on first?",
  "Break my next goal into small steps",
  "Summarise my week ahead",
];

export function AssistantView() {
  const chat = useStore((s) => s.chat);
  const addChatMessage = useStore((s) => s.addChatMessage);
  const updateChatMessage = useStore((s) => s.updateChatMessage);
  const clearChat = useStore((s) => s.clearChat);
  const name = useStore((s) => s.settings.name);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError("");
    setInput("");
    const userMsg = { id: uid(), role: "user" as const, content };
    const replyId = uid();
    addChatMessage(userMsg);
    addChatMessage({ id: replyId, role: "assistant", content: "" });
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let reply = "";
    try {
      const state = useStore.getState();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: state.chat.filter((m) => m.id !== replyId).map(({ role, content }) => ({ role, content })),
          context: buildContext(state),
        }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "The assistant couldn't be reached.");
      }
      // Read the reply piece by piece as it arrives
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        const errorAt = reply.indexOf("\u0000");
        if (errorAt !== -1) {
          setError(reply.slice(errorAt + 1));
          reply = reply.slice(0, errorAt).trim();
        }
        updateChatMessage(replyId, reply);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      // Remove an empty reply bubble if nothing came back
      if (!reply.trim()) useStore.setState((s) => ({ chat: s.chat.filter((m) => m.id !== replyId) }));
      setBusy(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-180px)] max-w-3xl flex-col">
      {chat.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <Sparkles size={26} />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {name ? `How can I help, ${name}?` : "How can I help today?"}
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted">
            I can see your tasks, calendar, goals and notes, so you can ask about your actual day.
          </p>
          <div className="mt-8 grid w-full max-w-xl gap-2 sm:grid-cols-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-xl border border-line bg-surface px-4 py-3 text-left text-sm text-ink transition-colors hover:border-faint"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-6 pb-6">
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearChat} disabled={busy}>
              <Eraser size={14} /> Clear chat
            </Button>
          </div>
          {chat.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-raised px-4 py-2.5 text-[15px] whitespace-pre-wrap text-ink">{m.content}</p>
              </div>
            ) : (
              <div key={m.id} className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text">
                  <Sparkles size={15} />
                </span>
                <div className="min-w-0 flex-1 text-[15px] leading-relaxed text-ink/90">
                  {m.content ? (
                    <Markdown text={m.content} />
                  ) : (
                    <span className="inline-flex gap-1 pt-2" aria-label="Thinking">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-faint" style={{ animationDelay: `${i * 150}ms` }} />
                      ))}
                    </span>
                  )}
                </div>
              </div>
            ),
          )}
          <div ref={endRef} />
        </div>
      )}

      {error && (
        <p className="mb-3 rounded-xl border border-bad/30 bg-bad/10 px-4 py-3 text-sm text-ink" role="alert">
          {error}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-4 flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-panel focus-within:border-faint"
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends; Shift + Enter makes a new line
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          placeholder="Ask about your day, tasks or goals"
          aria-label="Message the assistant"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-ink outline-none placeholder:text-faint [field-sizing:content]"
        />
        {busy ? (
          <Button type="button" variant="secondary" size="icon" className="h-10 w-10" onClick={() => abortRef.current?.abort()} aria-label="Stop reply">
            <Square size={14} />
          </Button>
        ) : (
          <Button type="submit" variant="primary" size="icon" className={cn("h-10 w-10")} disabled={!input.trim()} aria-label="Send message">
            <ArrowUp size={18} />
          </Button>
        )}
      </form>
      <p className="mt-2 text-center text-[11px] text-faint">The assistant can make mistakes. Your data is sent to Anthropic only when you send a message.</p>
    </div>
  );
}
