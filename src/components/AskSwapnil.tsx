"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, MessageCircle, SendHorizonal, X } from "lucide-react";
import { askChips, askSwapnil, type AskAction, type AskMode } from "@/content/ask";

/**
 * Lane 3 — "Ask Swapnil" chat (V1, no external LLM API).
 *
 * Curated knowledge + client-side BM25 retrieval (src/content/ask.ts).
 * This widget is also the live demo for the AI-chatbot service: fixed
 * answers, honest fallback, WhatsApp handoff — no invented facts.
 * Lazy-loaded from page.tsx via next/dynamic, so it stays out of the
 * home first-load bundle until the page is interactive.
 *
 * Placement (2026-12-24 fix): bottom-LEFT, ALWAYS visible after the
 * intro — the old stand-down hid it through the hero/pricing/contact,
 * so on a real phone the option simply was not there. On mobile it
 * sits one row ABOVE the sticky WhatsApp/resume pill so the two never
 * overlap; over the contact form it shrinks to icon-only, never
 * hidden. Portals to <body> for the same containing-block reason as
 * StickyCta. z-[60]: above nav/pill (40), below project sheet (80),
 * resume modal (90) and intro (200).
 */

interface Msg {
  from: "bot" | "user";
  text: string;
  actions?: AskAction[];
}

const GREETING: Record<AskMode, string> = {
  client:
    "Hi, I'm Swapnil's site assistant. Ask about prices, timelines or past work — or tap a question below. For anything specific to your business, Swapnil is on WhatsApp.",
  recruiter:
    "Hi, I'm Swapnil's site assistant. Ask about internships, projects, CGPA or credentials — or tap a question below.",
};

export default function AskSwapnil({ mode }: { mode: AskMode }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  /* Attention pulse runs only until the chat is opened once — its job
     is discoverability, not decoration. */
  const [hasOpened, setHasOpened] = useState(false);
  const [contactCompact, setContactCompact] = useState(false);
  /* While the page is scrolling the launcher compacts + dims so it
     stops covering the text lines passing under it (2026-12-26
     audit: services/proof/FAQ/contact); it restores 650ms after
     scroll stops. Never hidden, tap target returns at rest. */
  const [scrolling, setScrolling] = useState(false);
  useEffect(() => {
    let t = 0;
    const onScroll = () => {
      setScrolling(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setScrolling(false), 650);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(t); };
  }, []);
  const [messages, setMessages] = useState<Msg[]>([{ from: "bot", text: GREETING[mode] }]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  /* Mode switch = new audience, new conversation. Pricing answers
     from a client chat must never linger into the recruiter view. */
  useEffect(() => {
    setMessages([{ from: "bot", text: GREETING[mode] }]);
    setTyping(false);
    window.clearTimeout(timerRef.current);
  }, [mode]);

  /* Contact-form compaction only: shrink to icon-only over #contact
     so the launcher never covers form fields — but never hide it. */
  useEffect(() => {
    setMounted(true);
    const el = document.getElementById("contact");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setContactCompact(entry.isIntersecting),
      { rootMargin: "-12% 0px -18% 0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  /* Focus management: input on open, back to the button on close.
     Esc closes from anywhere while the panel is open. */
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        /* After the launcher un-hides (mobile sheet), or focus is lost. */
        window.setTimeout(() => buttonRef.current?.focus(), 60);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q || typing) return;
    setMessages((m) => [...m, { from: "user", text: q }]);
    setDraft("");
    const result = askSwapnil(q, mode);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setMessages((m) => [...m, { from: "bot", text: result.answer, actions: result.actions }]);
      return;
    }
    /* Brief typing beat: shows the answer is being looked up, and
       makes the demo feel like the chatbot service it sells. */
    setTyping(true);
    timerRef.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text: result.answer, actions: result.actions }]);
    }, 420);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  if (!mounted) return null;


  return createPortal(
    <>
      <style>{`
        @keyframes ask-sheet-in { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ask-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-3px); opacity: 1; } }
        @keyframes ask-pulse-ring { 0% { transform: scale(1); opacity: 0.55; } 70% { transform: scale(1.45); opacity: 0; } 100% { transform: scale(1.45); opacity: 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .ask-panel { animation: ask-sheet-in 0.38s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
          .ask-dot { animation: ask-dot 1s ease-in-out infinite; }
          .ask-dot-2 { animation-delay: 0.15s; }
          .ask-dot-3 { animation-delay: 0.3s; }
          .ask-pulse-ring { animation: ask-pulse-ring 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        }
      `}</style>

      {open && (
        <div
          role="dialog"
          aria-label="Ask Swapnil chat"
          data-ask-panel
          className="ask-panel fixed inset-x-0 bottom-0 z-[60] flex max-h-[82dvh] flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#101210] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:inset-x-auto sm:bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] sm:left-5 sm:max-h-[min(560px,calc(100dvh-7rem))] sm:w-[380px] sm:rounded-3xl md:left-8"
        >
          {/* Header */}
          <div className="relative flex items-center gap-3 border-b hairline px-5 py-4">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C6F135]/50 bg-[radial-gradient(circle_at_50%_35%,#3a3e35,#141613_75%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/swapnil-cutout.webp"
                alt=""
                loading="lazy"
                className="h-full w-full object-cover object-top brightness-125"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="display text-lg font-semibold uppercase leading-none text-silver-100">
                Ask <span className="text-[#C6F135]">Swapnil</span>
              </p>
              <p className="mt-1 text-[11px] leading-snug text-silver-300">
                {mode === "client"
                  ? "Prices, timelines, past work — ask anything."
                  : "Projects, stack, availability — ask anything."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.setTimeout(() => buttonRef.current?.focus(), 60);
              }}
              aria-label="Close chat"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border hairline text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.95] motion-reduce:transition-none"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            aria-live="polite"
            className="min-h-[180px] flex-1 space-y-3 overflow-y-auto px-5 py-4"
          >
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.from === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-md bg-[#C6F135] px-4 py-2.5 text-sm leading-relaxed text-[#0B0C0A]"
                      : "max-w-[88%] rounded-2xl rounded-bl-md border hairline bg-[#171a16] px-4 py-2.5 text-sm leading-relaxed text-silver-100"
                  }
                >
                  <p>{m.text}</p>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.actions.map((a) => (
                        <a
                          key={a.label}
                          href={a.href}
                          {...(a.external ? { target: "_blank", rel: "noreferrer" } : {})}
                          onClick={() => {
                            if (a.href.startsWith("#")) setOpen(false);
                          }}
                          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#C6F135]/60 px-4 text-[11px] font-semibold tracking-wider text-[#C6F135] transition hover:bg-[#C6F135] hover:text-[#0B0C0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none"
                        >
                          {a.label.toUpperCase()}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start" aria-label="Looking that up">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border hairline bg-[#171a16] px-4 py-3">
                  <span className="ask-dot h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                  <span className="ask-dot ask-dot-2 h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                  <span className="ask-dot ask-dot-3 h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                </div>
              </div>
            )}
          </div>

          {/* Suggested chips */}
          <div className="flex flex-wrap gap-2 px-5 pb-3">
            {askChips[mode].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => ask(chip)}
                className="inline-flex min-h-11 items-center rounded-full border hairline px-4 text-xs font-medium text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t hairline px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:pb-3"
          >
            <label htmlFor="ask-input" className="sr-only">
              Ask a question about Swapnil
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={300}
              placeholder={mode === "client" ? "Ask about price, timeline, work…" : "Ask about internships, projects, CGPA…"}
              className="min-h-11 min-w-0 flex-1 rounded-full border hairline bg-[#0B0C0A] px-4 text-sm text-silver-100 placeholder:text-silver-300/60 focus:border-[#C6F135] focus:outline-none focus:ring-2 focus:ring-[#C6F135]/40"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C6F135] text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.95] motion-reduce:transition-none"
            >
              <SendHorizonal className="h-5 w-5" aria-hidden />
            </button>
          </form>
        </div>
      )}

      {/* Launcher — bottom-left, opposite the sticky CTA pill.
          Big lime circle + black chat icon so it reads as "chat" at a
          glance on a phone (Swapnil, 2026-12-24: icon dikhna chahiye);
          label pill tucks behind the circle. Recruiter mobile: icon-only
          44px circle so it never covers the CGPA/availability lines
          (2026-12-24 audit); client keeps the big labelled icon.
          Pulse ring until first
          open, reduced-motion off. */}
      <button
        ref={buttonRef}
        type="button"
        data-ask-button
        aria-expanded={open}
        aria-label={open ? "Close Ask Swapnil chat" : "Open Ask Swapnil chat"}
        onClick={() => {
          setHasOpened(true);
          setOpen((v) => !v);
        }}
        className={`group fixed ${mode === "recruiter" ? "max-sm:min-h-11 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))]" : "bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))]"} left-[max(0.75rem,env(safe-area-inset-left,0px))] z-[60] flex min-h-[52px] items-center rounded-full shadow-[0_12px_34px_rgba(0,0,0,0.6)] transition-[opacity,transform,visibility] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0A] active:scale-[.97] motion-reduce:transition-none md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] md:left-8 visible ${scrolling && !open ? "translate-y-2 scale-[0.78] opacity-45" : "translate-y-0 opacity-100"} ${
          open ? "max-sm:invisible max-sm:pointer-events-none" : ""
        }`}
      >
        <span className={`relative z-10 flex shrink-0 items-center justify-center rounded-full bg-[#C6F135] text-[#0B0C0A] transition group-hover:bg-[#D8FF5C] motion-reduce:transition-none ${mode === "recruiter" ? "h-11 w-11 sm:h-[52px] sm:w-[52px]" : "h-[52px] w-[52px]"}`}>
          {!open && !hasOpened && (
            <span
              aria-hidden
              data-ask-pulse
              className="ask-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#C6F135]"
            />
          )}
          {open ? (
            <X className="h-6 w-6" strokeWidth={2.5} aria-hidden />
          ) : (
            <MessageCircle className={mode === "recruiter" ? "h-5 w-5 sm:h-[26px] sm:w-[26px]" : "h-[26px] w-[26px]"} strokeWidth={2.4} aria-hidden />
          )}
          {/* Online-style dot: signals "someone answers here". */}
          {!open && (
            <span
              aria-hidden
              className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-[#0B0C0A] bg-white"
            />
          )}
        </span>
        <span
          className={`-ml-4 flex h-11 items-center rounded-full border border-white/15 bg-[#101210]/95 pl-7 pr-4 text-xs font-bold tracking-[0.14em] text-silver-100 backdrop-blur-md transition group-hover:border-[#C6F135]/70 motion-reduce:transition-none md:text-[13px] ${
            !open ? "max-sm:hidden" : ""
          }`}
        >
          ASK&nbsp;<span className="text-[#C6F135]">SWAPNIL</span>
        </span>
      </button>
    </>,
    document.body,
  );
}
