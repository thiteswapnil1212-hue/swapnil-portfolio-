import {
  ArrowUpRight,
  Camera,
  Check,
  ClipboardCheck,
  Clock3,
  Eye,
  Globe,
  GraduationCap,
  KeyRound,
  Hammer,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  PenTool,
  ReceiptText,
  RefreshCcw,
  Rocket,
  Server,
  ShieldCheck,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

/* =====================================================================
   CLIENT-ONLY: The detailed plan.
   Six stages, package timelines, payment milestones, communication,
   client checklist and honest guarantees. No sales promises, ever.
   Mounted by the coordinator in client mode (replacing / augmenting
   the short Process section).
   ===================================================================== */

const WA =
  "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20to%20discuss%20a%20project%20for%20my%20business.";

type Stage = {
  icon: LucideIcon;
  title: string;
  duration: string;
  happens: string;
  youProvide: string[];
  youReceive: string[];
};

const stages: Stage[] = [
  {
    icon: MessageCircle,
    title: "Discovery call / WhatsApp",
    duration: "Day 0–1",
    happens:
      "A short conversation about your business, your goal and your budget — on WhatsApp or a call, whichever suits you. We fix the exact scope together: pages, features, and what is not included. No jargon, and no payment at this stage.",
    youProvide: [
      "What your business does and who it serves",
      "Your goal — enquiries, bookings, sales, credibility",
      "Any websites you like the look of (optional)",
      "Your rough budget range",
    ],
    youReceive: [
      "A fixed quote for the agreed scope",
      "A realistic delivery timeline",
      "A clear list of what is and is not included",
    ],
  },
  {
    icon: PenTool,
    title: "Design approval",
    duration: "1–7 days, by package",
    happens:
      "You see the design before any building starts — layout, colours, typography and the order of sections. We adjust it until it looks right for your business. The build begins only after your approval, never before.",
    youProvide: [
      "Your logo, photos and text — or tell me what is missing",
      "Honest feedback on the design draft",
      "Your approval to move to the build",
    ],
    youReceive: [
      "A design draft you can open and review",
      "Changes to the draft until it is approved",
      "A confirmed launch date based on the approved scope",
    ],
  },
  {
    icon: Hammer,
    title: "Build with live preview",
    duration: "The main build window",
    happens:
      "The approved design is built for real — mobile responsive, fast loading, WhatsApp and enquiry flows wired in. You get a live preview link from the start, so you watch it take shape instead of waiting for a surprise at the end. The 50% advance is due when this stage begins.",
    youProvide: [
      "Final text, prices and contact details",
      "Domain / hosting access, if you already have them",
      "Feedback on the preview as it grows",
    ],
    youReceive: [
      "A live preview link, updated as work progresses",
      "WhatsApp progress updates at every stage change",
      "A working build — not screenshots of one",
    ],
  },
  {
    icon: RefreshCcw,
    title: "Revisions",
    duration: "1–5 days, by feedback speed",
    happens:
      "Your included revision rounds (2–3, by package) are used here: text, photos, spacing, colours, section order — the polish that makes it yours. One consolidated list per round keeps this fast. Anything beyond the agreed scope is quoted first and built only if you approve the price.",
    youProvide: [
      "One clear feedback list per revision round",
      "Any replacement photos or corrected text",
      "Final approval of the preview",
    ],
    youReceive: [
      "The updated preview after every round",
      "A launch-ready version, checked on mobile and desktop",
      "A price upfront for anything extra — never a surprise bill",
    ],
  },
  {
    icon: Rocket,
    title: "Launch + handover",
    duration: "Launch day",
    happens:
      "Your site or tool goes live on your domain. We test the enquiry flow together — WhatsApp buttons, forms, links — so the first real customer never hits a broken button. The remaining 50% balance is due on launch, not before.",
    youProvide: [
      "Domain and hosting paid in your name (guidance included)",
      "Final go-ahead to publish",
      "The 50% balance payment on launch",
    ],
    youReceive: [
      "Your live website / tool on your own domain",
      "A handover walkthrough — what is where, how it works",
      "Access details for everything set up for you",
      "An invoice for every payment made",
    ],
  },
  {
    icon: LifeBuoy,
    title: "Support",
    duration: "7–30 days, by package",
    happens:
      "After launch you are not left alone with it. During your support period, fixes and small text or photo changes are included. Bigger changes or new features are quoted first, then built — and after the support period, the optional Monthly Care Plan (₹999/month, below) keeps updates, backups and small fixes covered.",
    youProvide: [
      "A short description or screenshot of any issue",
      "Small change requests (text, photo, price updates)",
    ],
    youReceive: [
      "Bug fixes during the support period",
      "Small text and photo changes included",
      "Honest advice on what to improve next, if anything",
    ],
  },
];

const packageTimelines = [
  {
    name: "Landing Page",
    price: "₹9,999",
    total: "5–7 days",
    revisions: "2 revision rounds",
    support: "7 days support",
    bar: "18%",
  },
  {
    name: "AI Chatbot & Automation",
    price: "₹14,999",
    total: "1–2 weeks",
    revisions: "2 revision rounds",
    support: "14 days support",
    bar: "36%",
  },
  {
    name: "Business Website",
    price: "₹19,999",
    total: "2–3 weeks",
    revisions: "3 revision rounds",
    support: "14 days support",
    bar: "56%",
  },
  {
    name: "Web App / MVP",
    price: "₹49,999",
    total: "4–8 weeks",
    revisions: "2 rounds, within scope",
    support: "30 days support",
    bar: "100%",
  },
];

const paymentMilestones = [
  {
    icon: Wallet,
    title: "50% to start the build",
    body: "Discovery and design approval come first. The 50% advance is due only when the build stage begins — after you have seen and approved the design.",
  },
  {
    icon: Rocket,
    title: "50% balance on launch",
    body: "The remaining half is due when your website or tool is live on your domain and tested with you. Never before launch, never in surprise instalments.",
  },
  {
    icon: ReceiptText,
    title: "Invoice for every payment",
    body: "Payment is by UPI or bank transfer, with an invoice for each payment. Domain and hosting are paid directly by you, in your name — I tell you the exact amount before you spend anything.",
  },
];

const communication = [
  {
    icon: MessagesSquare,
    title: "WhatsApp updates",
    body: "One WhatsApp thread for the whole project. You get an update at every stage change and whenever the preview moves — you never have to chase to know where things stand.",
  },
  {
    icon: Eye,
    title: "Live preview link",
    body: "From the build stage onwards you have a link you can open on your own phone or computer, any time. Feedback on the real thing, not on a description of it.",
  },
  {
    icon: Clock3,
    title: "Honest response times",
    body: "I am a student-builder, not a 24/7 agency desk: replies usually come the same day, not instantly at 2 AM. Urgent launch or support issues are prioritised. If a date is ever at risk, you hear it from me first — never at the last minute.",
  },
];

const checklist = [
  "Business name, logo (or just the name — logo design is not included)",
  "Real photos of your work, shop or team — phone photos are fine",
  "Services / products list with prices, if you show them",
  "Phone, WhatsApp number, address and opening hours",
  "Google Maps and social media links, if you have them",
  "Domain and hosting access — or buy them with my guidance",
  "For a chatbot: your common customer questions, prices and policies",
  "For a web app: who uses it, and the core features you need first",
];

const notIncluded = [
  { icon: Globe, label: "Domain charges" },
  { icon: Server, label: "Hosting charges" },
  { icon: PenTool, label: "Logo design" },
  { icon: Camera, label: "Professional photography" },
  { icon: Megaphone, label: "Paid advertising" },
];

const guarantees = [
  {
    title: "Design approval before build",
    body: "Nothing is built until you have seen the design and said yes. Your approval is the gate, every time.",
  },
  {
    title: "Fixed quote after scope",
    body: "Once we agree the scope in discovery, your quote is fixed. It does not grow quietly while the work is running.",
  },
  {
    title: "No surprise charges",
    body: "Anything beyond the agreed scope gets a price first. You decide, then I build. No approval, no charge.",
  },
  {
    title: "Support period included",
    body: "Every package includes 7–30 days of post-launch support for fixes and small changes, stated on the card before you pay.",
  },
];

function SectionLabel({ children }: { children: string }) {
  const slash = children.lastIndexOf(" / ");
  return (
    <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.3em] text-silver-300">
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
      {slash >= 0 ? (
        <span>
          {children.slice(0, slash)} <span className="text-[#C6F135]">/ {children.slice(slash + 3)}</span>
        </span>
      ) : (
        children
      )}
    </p>
  );
}

export function ClientPlan() {
  return (
    <section
      id="plan"
      className="relative overflow-hidden px-5 py-24 md:px-14 md:py-32"
    >
      <div data-reveal>
        <SectionLabel>THE DETAILED PLAN / CLIENT</SectionLabel>
        <h2
          data-words
          className="display mt-4 max-w-4xl text-5xl font-semibold uppercase leading-[0.95] md:text-7xl"
        >
          Exactly how your project <span className="accent-word text-[#C6F135]">runs.</span>
        </h2>
        <p className="mt-5 max-w-2xl leading-relaxed text-silver-300">
          Six stages, start to support. For every stage: what happens, what you
          provide, what you receive, and how long it typically takes. No black
          box, no vague promises — this is the whole process, in the open.
        </p>
      </div>

      {/* ------------- Student / exam honesty — stated up front ------------- */}
      <div
        data-reveal
        className="mt-12 rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:p-9"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/60 text-[#C6F135]">
            <GraduationCap className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="display text-2xl font-semibold uppercase leading-tight md:text-3xl">
              First, the honest part: I am a{" "}
              <span className="accent-word text-[#C6F135]">student.</span>
            </h3>
            <div className="mt-3 grid max-w-4xl gap-3 leading-relaxed text-silver-300 md:grid-cols-3 md:gap-6">
              <p>
                I am a second-year B.E. (AI &amp; DS) student at DY Patil, Pune — not an
                agency with a team behind me. You always deal with me directly, and the
                person who designs your site is the person who builds it.
              </p>
              <p>
                Exams are part of my calendar, so I plan around them openly: if an exam
                period falls near your project, you will know the dates before we start
                and the timeline is set around them — never discovered mid-build.
              </p>
              <p>
                That is also why I take small, well-defined scopes and work with a 50%
                advance: it books your slot in my schedule and protects both of us — you
                never pay in full upfront, and the work is committed on both sides.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------- 6-stage timeline ------------------------- */}
      <ol className="relative mt-16">
        <span
          aria-hidden
          className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-[#C6F135] via-[#C6F135]/35 to-[#C6F135]/5 md:left-[35px]"
        />
        {stages.map((stage, i) => (
          <li
            key={stage.title}
            data-reveal
            className="relative min-w-0 pb-8 pl-[72px] last:pb-0 md:pl-28"
          >
            <span className="absolute left-0 top-0 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C6F135] bg-[#141613] shadow-[0_18px_40px_rgba(0,0,0,0.55)] md:h-[72px] md:w-[72px]">
              <span className="display text-xl font-semibold text-[#C6F135] md:text-2xl">
                0{i + 1}
              </span>
            </span>
            <article className="min-w-0 rounded-2xl border hairline bg-[#141613] p-6 transition hover:border-[#C6F135]/50 md:p-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 text-[#C6F135]">
                  <stage.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="display min-w-0 text-2xl font-semibold uppercase leading-tight md:text-3xl">
                  {stage.title}
                </h3>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C6F135]/40 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135]">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden />
                  {stage.duration.toUpperCase()}
                </span>
              </div>
              <p className="mt-4 max-w-3xl leading-relaxed text-silver-300">
                {stage.happens}
              </p>
              <div className="mt-6 grid gap-6 border-t hairline pt-6 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
                    YOU PROVIDE
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-silver-300">
                    {stage.youProvide.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                          aria-hidden
                        />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.28em] text-[#C6F135]">
                    YOU RECEIVE
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-silver-100">
                    {stage.youReceive.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                          aria-hidden
                        />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {/* ----------------------- Package timeline cards ---------------------- */}
      <div data-reveal className="mt-20">
        <SectionLabel>TIMELINE BY PACKAGE</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          How long each <span className="accent-word text-[#C6F135]">build</span> takes.
        </h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-silver-300">
          Typical total time from discovery to launch. The clock runs smoothly
          when feedback and content arrive on time — if either is delayed, the
          launch date shifts, and you will be told the new date upfront.
        </p>
      </div>
      <div
        data-reveal
        className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {packageTimelines.map((pkg, i) => (
          <article
            key={pkg.name}
            className="group flex min-w-0 flex-col rounded-2xl border hairline bg-[#141613] p-7 transition hover:border-[#C6F135]/60"
          >
            <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
              <span className="text-[#C6F135]">0{i + 1}</span> · FROM{" "}
              <span className="text-[#C6F135]">₹</span>
              <span data-countup={pkg.price.replace("₹", "")}>{pkg.price.replace("₹", "")}</span>
            </p>
            <h4 className="display mt-3 text-2xl font-semibold uppercase leading-tight">
              {pkg.name}
            </h4>
            <p className="display mt-5 text-4xl font-semibold leading-none text-[#C6F135]">
              {pkg.total}
            </p>
            <span
              aria-hidden
              className="mt-4 block h-1 overflow-hidden rounded-full bg-white/10"
            >
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#C6F135]/60 via-[#C6F135] to-[#D8FF5C]"
                style={{ width: pkg.bar }}
              />
            </span>
            <ul className="mt-5 space-y-2 border-t hairline pt-5 text-sm text-silver-300">
              <li className="flex gap-2">
                <RefreshCcw
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                  aria-hidden
                />
                {pkg.revisions}
              </li>
              <li className="flex gap-2">
                <LifeBuoy
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                  aria-hidden
                />
                {pkg.support}
              </li>
            </ul>
          </article>
        ))}
      </div>

      {/* ------------------------ Payment milestones ------------------------ */}
      <div data-reveal className="mt-20">
        <SectionLabel>PAYMENT MILESTONES</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Half to start. Half on <span className="accent-word text-[#C6F135]">launch.</span>
        </h3>
      </div>
      <div
        data-reveal
        className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-3"
      >
        {paymentMilestones.map((milestone) => (
          <article key={milestone.title} className="min-w-0 bg-[#141613] p-7 md:p-8">
            <milestone.icon className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
              {milestone.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {milestone.body}
            </p>
          </article>
        ))}
      </div>

      {/* ------------------- Cancellation & ownership terms ------------------ */}
      <div data-reveal className="mt-20">
        <SectionLabel>CANCELLATION &amp; OWNERSHIP</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Clear terms, before you{" "}
          <span className="accent-word text-[#C6F135]">pay.</span>
        </h3>
      </div>
      <div
        data-reveal
        className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-2"
      >
        <article className="min-w-0 bg-[#141613] p-7 md:p-8">
          <RefreshCcw className="h-6 w-6 text-[#C6F135]" aria-hidden />
          <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
            If you cancel
          </h4>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-silver-300">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">Before design approval:</strong> cancel
                any time, nothing owed. The advance is only due once you have approved
                the design — if it was already paid, it is refunded in full.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">After design approval:</strong> the 50%
                advance covers your booked build slot and the design work already done
                for your project, so it is not refundable from this point.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">During the build:</strong> you can stop
                the project at any stage. The advance covers the work completed up to
                that point, and no balance is charged for work that was not done.
              </span>
            </li>
          </ul>
        </article>
        <article className="min-w-0 bg-[#141613] p-7 md:p-8">
          <KeyRound className="h-6 w-6 text-[#C6F135]" aria-hidden />
          <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
            What you own
          </h4>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-silver-300">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                Your <strong className="text-silver-100">domain and hosting stay in your
                name</strong>, paid directly by you — they are yours from day one, not
                held by me.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                Your <strong className="text-silver-100">content is yours</strong> — your
                business name, logo, photos and text remain your property at all times.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                The <strong className="text-silver-100">website files are handed over on
                full payment</strong> at launch. After that, the site is fully yours —
                including moving it to another developer later, if you ever want to.
              </span>
            </li>
          </ul>
        </article>
      </div>

      {/* ------------------------- Optional add-ons -------------------------- */}
      <div data-reveal className="mt-20">
        <SectionLabel>OPTIONAL ADD-ONS</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Only if you{" "}
          <span className="accent-word text-[#C6F135]">need</span> them.
        </h3>
      </div>
      <div data-reveal className="mt-10 grid gap-5 md:grid-cols-2">
        <article className="flex min-w-0 flex-col rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:p-8">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
            AFTER LAUNCH · CANCEL ANY MONTH
          </p>
          <h4 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold uppercase leading-tight">
            Monthly Care Plan
            <span className="text-[#C6F135]">
              ₹999<span className="text-lg text-silver-500">/month</span>
            </span>
          </h4>
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            Your included support period covers the first 7–30 days. After that, this
            keeps the site looked after without you having to think about it:
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver-300">
            {[
              "Updates — keeping the site current and secure",
              "Backups — a safe copy, so nothing is ever lost",
              "Small fixes — text, photo and price changes, broken links",
              "Uptime check — I verify your site is live and loading",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t hairline pt-4 text-sm leading-relaxed text-silver-500">
            New pages or features are not part of the care plan — those are quoted first,
            as always. No lock-in: stop any month and the site stays yours.
          </p>
        </article>
        <article className="flex min-w-0 flex-col rounded-2xl border hairline bg-[#141613] p-7 md:p-8">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
            CONTENT · BEFORE OR DURING THE BUILD
          </p>
          <h4 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold uppercase leading-tight">
            Copywriting
            <span className="text-[#C6F135]">from ₹2,999</span>
          </h4>
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            Most businesses know their work well but freeze at a blank page. If that is
            you, I write the words as well as building the site:
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver-300">
            {[
              "Headline and hero text that says what you do, clearly",
              "Services and about sections in simple, correct English",
              "Based on a short conversation about your business — your facts, no invented claims",
              "You review and approve every line before launch",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t hairline pt-4 text-sm leading-relaxed text-silver-500">
            Final price depends on the number of pages and is fixed before work starts.
            Already have your content? Then you do not need this at all.
          </p>
        </article>
      </div>

      {/* -------------------------- Communication --------------------------- */}
      <div data-reveal className="mt-20">
        <SectionLabel>COMMUNICATION</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          You always know where it <span className="accent-word text-[#C6F135]">stands.</span>
        </h3>
      </div>
      <div
        data-reveal
        className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-3"
      >
        {communication.map((item) => (
          <article key={item.title} className="min-w-0 bg-[#141613] p-7 md:p-8">
            <item.icon className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
              {item.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      {/* --------------------- Checklist + not included --------------------- */}
      <div className="mt-20 grid items-start gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div
          data-reveal
          className="min-w-0 rounded-2xl border hairline bg-[#141613] p-7 md:p-9"
        >
          <ClipboardCheck className="h-6 w-6 text-[#C6F135]" aria-hidden />
          <h3 className="display mt-4 text-3xl font-semibold uppercase leading-tight">
            What you need to <span className="accent-word text-[#C6F135]">provide.</span>
          </h3>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-silver-300">
            Do not worry if some of this is missing. I plan the structure,
            guide the copy (full copywriting is an optional add-on, from ₹2,999),
            and give you a simple photo list — real photos from
            your own phone build more trust than stock images. Anything
            missing is flagged before the build, never discovered mid-way.
          </p>
          <ul className="mt-6 grid gap-x-8 gap-y-3 text-sm leading-relaxed text-silver-300 sm:grid-cols-2">
            {checklist.map((item) => (
              <li key={item} className="flex gap-2">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                  aria-hidden
                />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-reveal
          className="min-w-0 rounded-2xl border hairline bg-[#141613] p-7 md:p-9"
        >
          <SectionLabel>NOT INCLUDED IN THE PRICE</SectionLabel>
          <ul className="mt-5 divide-y divide-white/10">
            {notIncluded.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-3 py-3.5 text-sm text-silver-300"
              >
                <item.icon
                  className="h-4 w-4 shrink-0 text-silver-500"
                  aria-hidden
                />
                <span className="min-w-0">{item.label}</span>
                <X className="ml-auto h-4 w-4 shrink-0 text-silver-500" aria-hidden />
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-silver-300">
            Domain and hosting usually run ₹500–₹2,000 per year, paid directly
            by you so they stay in your name. I will tell you the exact cost
            before you pay anything.
          </p>
        </div>
      </div>

      {/* --------------------------- Guarantees ----------------------------- */}
      <div data-reveal className="mt-20">
        <SectionLabel>GUARANTEES — STATED HONESTLY</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          What I <span className="accent-word text-[#C6F135]">guarantee.</span> What I don&apos;t.
        </h3>
      </div>
      <div
        data-reveal
        className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 sm:grid-cols-2"
      >
        {guarantees.map((guarantee) => (
          <article
            key={guarantee.title}
            className="min-w-0 bg-[#141613] p-7 transition hover:bg-[#0B0C0A] md:p-8"
          >
            <ShieldCheck className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
              {guarantee.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {guarantee.body}
            </p>
          </article>
        ))}
      </div>
      <div
        data-reveal
        className="mt-5 rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:p-9"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/60 text-[#C6F135]">
            <X className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="display text-2xl font-semibold uppercase leading-tight md:text-3xl">
              No sales or customer guarantees.
            </h4>
            <p className="mt-3 max-w-3xl leading-relaxed text-silver-300">
              I do not guarantee sales, customers, enquiries or Google
              rankings — and you should be careful with anyone who does. A
              website or AI tool is the shopfront and the system; results also
              depend on your offer, your pricing, your traffic and how fast
              enquiries are followed up. What I control, I guarantee above:
              the design, the build, the timeline, the price and the support.
            </p>
          </div>
        </div>
      </div>

      {/* -------------------------------- CTA -------------------------------- */}
      <div
        data-reveal
        className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-[#C6F135]/30 pt-10"
      >
        <p className="display min-w-0 text-2xl font-semibold uppercase leading-tight md:text-3xl">
          Stage one costs <span className="accent-word text-[#C6F135]">nothing.</span>
          <span className="block text-silver-500">
            Start with the discovery chat.
          </span>
        </p>
        <a
          data-magnetic
          href={WA}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
        >
          WHATSAPP — START STAGE 01
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
