"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, Eye, X, ZoomIn, ZoomOut } from "lucide-react";

/**
 * Resume viewer (point 8): a self-contained "View Resume" button that opens
 * the PDF in a modal instead of forcing a download. Download stays a
 * separate, explicit action inside the modal header.
 *
 * Usage (coordinator wires triggers; multiple instances are fine, each
 * owns its state):
 *
 *   import { ResumeButton } from "@/components/ResumeViewer";
 *
 *   <ResumeButton />                                   // default pill
 *   <ResumeButton label="View Resume" className="…" /> // caller styling
 *
 * `className`, when passed, replaces the default pill styling entirely
 * (pass the full class string, e.g. copied from the anchor it replaces).
 *
 * QA hooks: [data-resume-open] on the trigger, [data-resume-viewer] on
 * the modal root, [data-resume-close] / [data-resume-download] inside.
 */

export const RESUME_PDF_URL = "/Swapnil_Thite_Resume.pdf";

/** Current resume is a single page; bump this if a longer one replaces it. */
const RESUME_PAGES = 1;

/** Zoom steps as fractions of the modal body width (1 = fit width). */
const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const DEFAULT_ZOOM_INDEX = ZOOM_STEPS.indexOf(1);

const DEFAULT_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/60 px-7 text-xs font-semibold tracking-wider text-silver-100 backdrop-blur-sm transition hover:bg-[#C6F135] hover:text-black";

const ICON_BUTTON_CLASS =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border hairline text-silver-300 transition hover:bg-[#C6F135] hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-silver-300";

export function ResumeButton({
  className,
  label = "View Resume",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    // Return focus to the trigger once the portal has unmounted.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-resume-open="true"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={className ?? DEFAULT_BUTTON_CLASS}
      >
        <Eye className="h-4 w-4 shrink-0" aria-hidden />
        {label}
      </button>
      {open &&
        createPortal(<ResumeModal onClose={close} />, document.body)}
    </>
  );
}

function ResumeModal({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [loaded, setLoaded] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);

  const zoom = ZOOM_STEPS[zoomIndex];
  // Keep the initial src exactly as specified; only append &page= when
  // navigating beyond page 1 (the browser PDF viewer honours it).
  const embedSrc =
    page > 1
      ? `${RESUME_PDF_URL}#toolbar=0&view=FitH&page=${page}`
      : `${RESUME_PDF_URL}#toolbar=0&view=FitH`;

  // Focus the close button, lock body scroll, close on Escape.
  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // If the embed never reports load (some mobile PDF handlers), surface
  // the open-in-new-tab escape hatch instead of an endless spinner.
  useEffect(() => {
    if (loaded || embedFailed) return;
    const t = window.setTimeout(() => setLoadTimedOut(true), 8000);
    return () => window.clearTimeout(t);
  }, [loaded, embedFailed]);

  // Keep Tab cycling inside the modal chrome. (Once focus enters the PDF
  // iframe itself, key events belong to the PDF viewer — inherent to
  // embedding; Escape works whenever focus is on the modal controls.)
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      data-resume-viewer="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={trapTab}
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div
        ref={panelRef}
        className="rise flex h-dvh w-full flex-col overflow-hidden border hairline bg-[#0B0C0A] shadow-[0_40px_120px_rgba(0,0,0,0.85)] sm:h-[min(92dvh,1100px)] sm:w-[min(960px,100%)] sm:rounded-3xl"
      >
        {/* Header: title, page + zoom controls, download, new tab, close */}
        <div className="flex flex-wrap items-center gap-2 border-b hairline px-3 py-3 sm:flex-nowrap sm:gap-3 sm:px-5">
          <div className="order-1 min-w-0 flex-1">
            <h2
              id={titleId}
              className="display truncate text-base font-semibold uppercase leading-tight tracking-wide text-silver-100 sm:text-lg"
            >
              <span aria-hidden className="mr-2 inline-block h-2 w-2 rounded-full bg-[#C6F135] align-middle" />
              Resume
            </h2>
            <p className="hidden truncate text-[11px] font-semibold tracking-[0.14em] text-[#C6F135]/85 sm:block">
              SWAPNIL THITE — PDF
            </p>
          </div>

          {/* Forces page/zoom onto a second header row on mobile */}
          <div className="order-5 h-0 basis-full sm:hidden" aria-hidden />

          {/* Page controls */}
          <div
            className="order-6 flex items-center gap-1 rounded-full border hairline p-1 sm:order-2"
            aria-label="Page controls"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-base text-silver-300 transition hover:bg-[#C6F135] hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-silver-300"
            >
              −
            </button>
            <span className="min-w-14 text-center text-[11px] font-medium tracking-wider text-silver-300">
              Page {page} / {RESUME_PAGES}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= RESUME_PAGES}
              onClick={() => setPage((p) => Math.min(RESUME_PAGES, p + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-base text-silver-300 transition hover:bg-[#C6F135] hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-silver-300"
            >
              +
            </button>
          </div>

          {/* Zoom controls */}
          <div
            className="order-7 flex items-center gap-1 rounded-full border hairline p-1 sm:order-3"
            aria-label="Zoom controls"
          >
            <button
              type="button"
              data-resume-zoom-out="true"
              aria-label="Zoom out"
              disabled={zoomIndex <= 0}
              onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-silver-300 transition hover:bg-[#C6F135] hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-silver-300"
            >
              <ZoomOut className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Reset zoom to fit width"
              title="Fit width"
              onClick={() => setZoomIndex(DEFAULT_ZOOM_INDEX)}
              className="min-w-11 rounded-full px-1 py-1.5 text-center text-[11px] font-medium tracking-wider text-silver-300 transition hover:bg-[#C6F135] hover:text-black"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              data-resume-zoom-in="true"
              aria-label="Zoom in"
              disabled={zoomIndex >= ZOOM_STEPS.length - 1}
              onClick={() =>
                setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-full text-silver-300 transition hover:bg-[#C6F135] hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-silver-300"
            >
              <ZoomIn className="h-4 w-4" aria-hidden />
            </button>
          </div>

          {/* Download: separate, explicit action */}
          <a
            href={RESUME_PDF_URL}
            download
            data-resume-download="true"
            aria-label="Download resume PDF"
            className="order-2 flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-3.5 text-[11px] font-bold tracking-wider text-black transition hover:bg-[#D8FF5C] sm:order-4 sm:px-5"
          >
            <Download className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">DOWNLOAD</span>
          </a>

          <a
            href={RESUME_PDF_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Open resume in new tab"
            title="Open in new tab"
            className={`${ICON_BUTTON_CLASS} order-3 sm:order-5`}
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>

          <button
            ref={closeRef}
            type="button"
            data-resume-close="true"
            aria-label="Close resume viewer"
            onClick={onClose}
            className={`${ICON_BUTTON_CLASS} order-4 sm:order-6`}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {/* Body: embedded PDF, zoom scales the wrapper width */}
        <div className="relative min-h-0 flex-1 overflow-auto bg-[#141416]">
          {embedFailed ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
              <Eye className="h-8 w-8 text-silver-500" aria-hidden />
              <p className="max-w-sm text-sm leading-relaxed text-silver-300">
                The resume preview could not load in this browser. Open it
                in a new tab or download the PDF instead.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#C6F135] px-6 text-xs font-bold tracking-wider text-black transition hover:bg-[#D8FF5C]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  OPEN IN NEW TAB
                </a>
                <a
                  href={RESUME_PDF_URL}
                  download
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C6F135]/70 px-6 text-xs font-semibold tracking-wider text-silver-100 transition hover:bg-[#C6F135] hover:text-black"
                >
                  <Download className="h-4 w-4" aria-hidden />
                  DOWNLOAD PDF
                </a>
              </div>
            </div>
          ) : (
            <>
              {!loaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#141416] px-6 text-center">
                  <p className="animate-pulse text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]">
                    LOADING RESUME
                  </p>
                  {loadTimedOut && (
                    <p className="text-xs text-silver-500">
                      Taking a while?{" "}
                      <a
                        href={RESUME_PDF_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-[#D8FF5C] underline underline-offset-4"
                      >
                        Open the PDF in a new tab
                      </a>
                    </p>
                  )}
                </div>
              )}
              <div
                className={`h-full transition-[width] duration-300 ease-out ${
                  zoom <= 1 ? "mx-auto" : ""
                }`}
                style={{ width: `${zoom * 100}%` }}
              >
                <iframe
                  key={embedSrc}
                  src={embedSrc}
                  title="Swapnil Thite resume PDF"
                  onLoad={() => setLoaded(true)}
                  onError={() => setEmbedFailed(true)}
                  className="block h-full w-full border-0 bg-white"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer fallback: only when the embed fails or times out */}
        {(embedFailed || (loadTimedOut && !loaded)) && (
        <div className="flex items-center justify-between gap-3 border-t hairline px-4 py-2.5 text-xs text-silver-500 sm:px-5">
          <span className="truncate">Open or download the PDF</span>
          <span className="flex shrink-0 items-center gap-4">
            <a
              href={RESUME_PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-silver-100 underline-offset-4 transition hover:text-[#D8FF5C] hover:underline"
            >
              Open PDF
            </a>
            <a
              href={RESUME_PDF_URL}
              download
              className="font-semibold text-silver-100 underline-offset-4 transition hover:text-[#D8FF5C] hover:underline"
            >
              Download
            </a>
          </span>
        </div>
        )}
      </div>
    </div>
  );
}
