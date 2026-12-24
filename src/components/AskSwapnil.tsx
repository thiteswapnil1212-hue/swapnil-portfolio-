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
 * Placement coordination: bottom-LEFT, opposite the sticky WhatsApp /
 * resume pill (bottom-right). It stands down with the same rules as
 * that pill — hidden through the hero, while the pricing decision
 * bar owns the bottom edge, and over the contact section — so it
 * never covers a CTA or the form. Portals to <body> for the same
 * containing-block reason as StickyCta. z-[60]: above nav/pill (40),
 * below project sheet (80), resume modal (90) and intro (200).
 */

interface Msg {
  from: "bot" | "user";
  text: string;
  actions?: AskAction[];
}

const GREETING: Record<AskMode, string> = {
  client:
    "Hi, I'm Swapnil's site assistant. Ask about prices, timelines or past work — or tap a question below. Anything I don't know goes to Swapnil on WhatsApp.",
  recruiter:
    "Hi, I'm Swapnil's site assistant. Ask about internships, projects, CGPA or credentials — or tap a question below.",
};

export default function AskSwapnil({ mode }: { mode: AskMode }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [standDown, setStandDown] = useState(true);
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

  /* Stand-down coordination, mirroring StickyCta: hero, pricing
     section (decision bar owns the bottom edge) and contact. */
  useEffect(() => {
    let pastHero = false;
    let pricingInView = false;
    let contactInView = false;
    const publish = () => setStandDown(!pastHero || pricingInView || contactInView);
    let raf = 0;
    const updateHero = () => {
      raf = 0;
      const hero = document.getElementById("hero");
      pastHero = !hero || hero.getBoundingClientRect().bottom <= window.innerHeight * 0.18;
      publish();
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(updateHero);
    };
    updateHero();
    setMounted(true);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });

    const observers: IntersectionObserver[] = [];
    const watch = (id: string, rootMargin: string, set: (v: boolean) => void) => {
      const el = document.getElementById(id);
      if (!el || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        ([entry]) => {
          set(entry.isIntersecting);
          publish();
        },
        { rootMargin, threshold: 0 },
      );
      io.observe(el);
      observers.push(io);
    };
    /* Same band ClientServices uses for the pricing decision bar. */
    watch("services", "-30% 0px -30% 0px", (v) => (pricingInView = v));
    watch("contact", "-12% 0px -18% 0px", (v) => (contactInView = v));
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      observers.forEach((io) => io.disconnect());
    };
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

  const buttonHidden = standDown && !open;

  return createPortal(
    <>
      <style>{`
        @keyframes ask-sheet-in { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ask-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-3px); opacity: 1; } }
        @media (prefers-reduced-motion: no-preference) {
          .ask-panel { animation: ask-sheet-in 0.38s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
          .ask-dot { animation: ask-dot 1s ease-in-out infinite; }
          .ask-dot-2 { animation-delay: 0.15s; }
          .ask-dot-3 { animation-delay: 0.3s; }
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
                Fixed answers from this site — no AI guessing.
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

      {/* Launcher — bottom-left, opposite the sticky CTA pill. */}
      <button
        ref={buttonRef}
        type="button"
        data-ask-button
        aria-expanded={open}
        aria-label={open ? "Close Ask Swapnil chat" : "Open Ask Swapnil chat"}
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-[max(0.75rem,env(safe-area-inset-left,0px))] z-[60] flex min-h-12 items-center gap-2 rounded-full border border-[#C6F135]/60 bg-[#101210]/95 px-4 text-[11px] font-semibold tracking-wider text-silver-100 shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-[opacity,transform,visibility] duration-500 ease-out hover:border-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] md:left-8 md:px-5 md:text-xs ${
          buttonHidden
            ? "invisible pointer-events-none translate-y-4 opacity-0"
            : "visible translate-y-0 opacity-100"
        } ${open ? "max-sm:invisible max-sm:pointer-events-none" : ""}`}
      >
        {open ? (
          <X className="h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
        ) : (
          <MessageCircle className="h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
        )}
        ASK SWAPNIL
      </button>
    </>,
    document.body,
  );
}
