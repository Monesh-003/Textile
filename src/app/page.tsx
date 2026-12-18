import Link from "next/link";
import { auth } from "@/lib/auth";
import { SpmgLogo } from "@/components/SpmgLogo";
import {
  StitchThreadOverlay,
} from "@/components/StitchThreadOverlay";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { ProcessInteractive } from "@/components/ProcessInteractive";
import { MobileLandingNav } from "@/components/MobileLandingNav";
import { Atelier3DShowcase } from "@/components/Atelier3DShowcase";
import {
  ArrowUpRight,
  ArrowDown,
  Scissors,
  Boxes,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Layers,
} from "lucide-react";

const MARQUEE_ITEMS = [
  "Cut by hand",
  "Stitched in Pallipalayam",
  "Cotton & linen",
  "Made to last",
  "Small batches",
  "Honest pricing",
  "6-stage quality check",
];

const STAGES = [
  { name: "Cutting", batch: "JOB-2026-012 • 200 shirts", status: "ACTIVE" },
  { name: "Stitching", batch: "JOB-2026-011 • 200 shirts", status: "ACTIVE" },
  { name: "Ironing", batch: "Steam press & collar shaping", status: "READY" },
  { name: "Quality Check", batch: "JOB-2026-013 • 60 shirts", status: "INSPECT" },
  { name: "Packing", batch: "Boxed with collar bands", status: "QUEUED" },
  { name: "Dispatch", batch: "Retail delivery & GST invoice", status: "READY" },
];

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAF8F3] text-[#16261E]">
      {/* Scroll-drawn stitching thread */}
      <StitchThreadOverlay />

      {/* Top Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-[rgba(22,38,30,0.08)] bg-[#FAF8F3]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <SpmgLogo size={38} />
            <div>
              <p className="font-serif text-lg font-semibold leading-tight text-[#16261E]">
                Palani Murugan
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#9C7A3C]">
                GARMENTS • PALLIPALAYAM
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-semibold tracking-wide text-[#16261E]/80 md:flex">
            <a href="#collection" className="transition hover:text-[#B93829]">
              Collection
            </a>
            <a href="#process" className="transition hover:text-[#B93829]">
              Process
            </a>
            <Link href="/production" className="transition hover:text-[#B93829]">
              Floor Queue
            </Link>
            <Link href="/inventory" className="transition hover:text-[#B93829]">
              Stock Ledger
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={session ? "/dashboard" : "/login"}
              className="hidden min-h-[42px] items-center gap-2 rounded-lg bg-[#16261E] px-5 py-2.5 text-xs font-bold tracking-wider text-[#FAF8F3] uppercase shadow-xs transition hover:bg-[#22382D] active:scale-[0.98] md:inline-flex"
            >
              {session ? "Open Dashboard" : "Start An Order"}
            </Link>
            <MobileLandingNav isLoggedIn={!!session} />
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-20 flex-1">
        {/* HERO SECTION: Editorial Cream + Forest Atelier Split */}
        <section className="relative flex min-h-[calc(100vh-4.75rem)] flex-col justify-between overflow-hidden">
          <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-12 lg:py-16 hero-enter">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B93829]">
                Made-to-Order Wholesale Atelier
              </p>
              <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#16261E] sm:text-5xl lg:text-6xl">
                Every thread{" "}
                <span className="italic font-medium text-[#9C7A3C]">
                  made to last.
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#16261E]/75 sm:text-base">
                Shri Palani Murugan Garments is a men&apos;s shirt atelier in
                Pallipalayam, Tamil Nadu. We cut, stitch, and finish cotton and
                linen shirts in considered batches — tracked live from raw
                cloth to retail dispatch.
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a
                  href="#collection"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#16261E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#22382D] active:scale-[0.98] sm:w-auto"
                >
                  Explore The Collection
                  <ArrowUpRight className="h-4 w-4 text-[#C8963E]" />
                </a>
                <Link
                  href={session ? "/dashboard" : "/login"}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[rgba(22,38,30,0.2)] bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#16261E] transition hover:border-[#16261E] active:scale-[0.98] sm:w-auto"
                >
                  Open ERP Portal
                </Link>
              </div>

              <a
                href="#collection"
                className="inline-flex items-center gap-2 pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#16261E]/55 transition hover:text-[#B93829]"
              >
                Scroll <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Right Atelier Panel: Sage-Tinted Showcase + Live Floor Status */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[rgba(22,38,30,0.1)] bg-gradient-to-br from-[#95A495] via-[#7A8C7D] to-[#4E6154] p-6 sm:p-8 shadow-xl">
                <div className="rounded-xl border border-white/25 bg-[#FAF8F3]/92 p-5 backdrop-blur-md shadow-lg">
                  <div className="mb-4 flex items-center justify-between border-b border-[rgba(22,38,30,0.08)] pb-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#9C7A3C]">
                        Live Factory Floor
                      </p>
                      <p className="font-serif text-lg font-semibold text-[#16261E]">
                        6-Stage Production Ledger
                      </p>
                    </div>
                    <span className="rounded-full bg-[#16261E] px-3 py-1 font-mono text-[10px] font-bold text-[#FAF8F3]">
                      LIVE SYNC
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {STAGES.map((s, i) => (
                      <div
                        key={s.name}
                        className="flex items-center justify-between rounded-lg border border-[rgba(22,38,30,0.08)] bg-white px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#16261E]">
                            0{i + 1}. {s.name}
                          </p>
                          <p className="truncate font-mono text-[10px] text-slate-500">
                            {s.batch}
                          </p>
                        </div>
                        <span className="ml-2 shrink-0 rounded bg-[#16261E]/8 px-2 py-0.5 font-mono text-[10px] font-bold text-[#B93829]">
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Forest Marquee Ticker Ribbon */}
          <div className="w-full overflow-hidden bg-[#16261E] py-3.5 text-[#FAF8F3]">
            <div className="animate-marquee items-center gap-10">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                (item, idx) => (
                  <span
                    key={idx}
                    className="flex items-center gap-8 font-serif text-sm italic tracking-wide text-[#FAF8F3]/90"
                  >
                    <span>{item}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8963E]" />
                  </span>
                )
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: THE COLLECTION ("Pick your cloth.") */}
        <section id="collection" className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93829]">
                02 · The Collection
              </p>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-[#16261E] sm:text-5xl">
                Pick your{" "}
                <span className="italic font-medium text-[#526D8A]">cloth.</span>
              </h2>
            </div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#16261E] underline decoration-[#B93829] underline-offset-4 transition hover:text-[#B93829]"
            >
              Place Bulk Order <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <CollectionShowcase />
        </section>

        {/* SECTION 2B: 3D GARMENT ANATOMY & LAYERED FABRIC SHOWCASE */}
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <Atelier3DShowcase />
        </section>

        {/* SECTION 3: INTERACTIVE 6-STAGE FLOOR BLUEPRINT */}
        <section id="process" className="mx-auto max-w-7xl px-6 pb-20">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93829]">
              03 · The Process
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#16261E] sm:text-4xl">
              Six stages,{" "}
              <span className="italic font-medium text-[#9C7A3C]">
                one connected ledger.
              </span>
            </h2>
          </div>
          <ProcessInteractive />
        </section>

        {/* SECTION 4: CONNECTED ERP MODULES */}
        <section className="border-t border-[rgba(22,38,30,0.08)] bg-white/70 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-12 max-w-2xl">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93829]">
                04 · Integrated System
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#16261E] sm:text-4xl">
                One database connecting every loom, table, and invoice.
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Boxes,
                  title: "BOM & Stock Ledger",
                  desc: "Orders calculate cloth, buttons, thread, and collar needs. Every movement writes a traceable row.",
                  href: "/inventory",
                },
                {
                  icon: Scissors,
                  title: "Section-Wise Logins",
                  desc: "Cutting, Stitching, Ironing, QC, and Packing heads advance batches with automatic alerts.",
                  href: "/production",
                },
                {
                  icon: Receipt,
                  title: "Billing & Shop Ledgers",
                  desc: "Dispatching finished shirts generates invoices and tracks Unpaid, Partial, and Paid balances.",
                  href: "/billing",
                },
                {
                  icon: Layers,
                  title: "Shirt Design Catalog",
                  desc: "Manage Formal and Linen variants by size, colour, and fabric with per-shirt margin tracking.",
                  href: "/masters",
                },
                {
                  icon: ShieldCheck,
                  title: "Role-Based Access Control",
                  desc: "Double-enforced route middleware and API checks across Owner, Manager, Section Heads, and Accounts.",
                  href: "/login",
                },
                {
                  icon: TrendingUp,
                  title: "Demand Forecast & Reports",
                  desc: "3-month moving average production targets, top-selling fabrics, and unit economics charts.",
                  href: "/reports",
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <Link
                    key={feat.title}
                    href={feat.href}
                    className="group rounded-2xl border border-[rgba(22,38,30,0.08)] bg-[#FAF8F3] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#B93829]/40 hover:bg-white hover:shadow-md"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(22,38,30,0.1)] bg-white text-[#16261E] transition group-hover:bg-[#16261E] group-hover:text-[#FAF8F3]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#16261E]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#16261E]/70">
                      {feat.desc}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-20 border-t border-[rgba(22,38,30,0.08)] bg-[#16261E] py-8 text-center text-xs text-[#FAF8F3]/75">
        Shri Palani Murugan Garments • Pallipalayam, Namakkal District • Integrated Textile Processing Management System
      </footer>
    </div>
  );
}
