"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, CheckCircle2 } from "lucide-react";

const CRAFT_STAGES = [
  {
    step: "01",
    name: "Cutting",
    metric: "1.65m / shirt",
    pct: 17,
    summary:
      "Fabric rolls are inspected for shade consistency, layered on 24-ft cutting tables, and precision-cut by size.",
    output: "Deducts raw cloth & reserves BOM trims automatically",
    batchCount: "2 batches active (400 pcs)",
  },
  {
    step: "02",
    name: "Stitching",
    metric: "14 SPI lockstitch",
    pct: 33,
    summary:
      "Dedicated collar, cuff, placket, and side-seam stations assemble each shirt with 40/2 spun polyester thread.",
    output: "Tracked by batch ID with live piece counts",
    batchCount: "1 batch active (200 pcs)",
  },
  {
    step: "03",
    name: "Ironing",
    metric: "180°C steam press",
    pct: 50,
    summary:
      "Vacuum steam pressing shapes the fused spread collar, sharpens cuffs, and sets the front placket.",
    output: "Prepares garments for 100% visual inspection",
    batchCount: "Ready for incoming stitched lots",
  },
  {
    step: "04",
    name: "Quality Check",
    metric: "Zero-defect gate",
    pct: 67,
    summary:
      "Every stitch line, buttonhole tension, and measurement spec is verified; rejects route to rework or scrap.",
    output: "Logs damaged_items & protects retail batch quality",
    batchCount: "1 batch inspecting (60 pcs)",
  },
  {
    step: "05",
    name: "Packing",
    metric: "Collar-band boxed",
    pct: 83,
    summary:
      "Shirts are pinned with butterfly collar supports, folded to retail spec, and packed into size-sorted cartons.",
    output: "Updates finished_stock inventory in real time",
    batchCount: "Queued after QC sign-off",
  },
  {
    step: "06",
    name: "Dispatch",
    metric: "GST & Ledger sync",
    pct: 100,
    summary:
      "Cartons ship to Erode, Salem, Coimbatore & Pallipalayam retail partners with instant invoice generation.",
    output: "Reduces finished stock & updates customer balance",
    batchCount: "Ready for retail dispatch",
  },
];

export function ProcessInteractive() {
  const [active, setActive] = useState<number>(0);
  const current = CRAFT_STAGES[active];

  return (
    <div className="rounded-2xl border border-[rgba(22,38,30,0.1)] bg-[#16261E] p-6 text-[#FAF8F3] shadow-xl sm:p-10">
      {/* Live Animated Pipeline Progress Bar */}
      <div className="mb-8 rounded-xl border border-white/10 bg-black/20 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8963E]">
              Live Production Flow • Stage {current.step} of 06
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-white tabular-nums">
            {current.pct}% Pipeline Completion
          </span>
        </div>

        {/* Spring-animated progress track */}
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C8963E] via-[#E07A5F] to-emerald-400"
            style={{
              width: `${current.pct}%`,
              transition: "width 620ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        </div>

        {/* Step Nodes */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 text-center sm:grid-cols-6">
          {CRAFT_STAGES.map((st, idx) => {
            const done = idx <= active;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setActive(idx)}
                className={`rounded-md py-1 font-mono text-[10px] font-semibold transition-all duration-300 ${
                  idx === active
                    ? "bg-white/15 text-white scale-105"
                    : done
                      ? "text-emerald-300 hover:bg-white/5"
                      : "text-white/40 hover:text-white/70"
                }`}
              >
                {st.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Spring-Physics Stage Cards */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-2.5 lg:col-span-6">
          {CRAFT_STAGES.map((st, idx) => {
            const isSelected = idx === active;
            return (
              <div
                key={st.step}
                className={`overflow-hidden rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "border-[#C8963E]/60 bg-[#FAF8F3] text-[#16261E] shadow-lg scale-[1.01]"
                    : "border-white/10 bg-white/4 text-[#FAF8F3]/85 hover:bg-white/10"
                }`}
                style={{
                  transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-expanded={isSelected}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-[#B93829]" : "text-[#C8963E]"
                      }`}
                    >
                      {st.step}
                    </span>
                    <span className="font-serif text-base font-semibold">
                      {st.name}
                    </span>
                    {idx < active && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-[10px] ${
                        isSelected ? "text-[#16261E]/70" : "text-[#FAF8F3]/50"
                      }`}
                    >
                      {st.metric}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ${
                        isSelected ? "rotate-180 text-[#B93829]" : "text-white/50"
                      }`}
                      style={{
                        transitionTimingFunction:
                          "cubic-bezier(0.34, 1.56, 0.64, 1)",
                      }}
                    />
                  </div>
                </button>

                {/* Spring Expandable Card Body */}
                <div
                  className="grid transition-all duration-400"
                  style={{
                    gridTemplateRows: isSelected ? "1fr" : "0fr",
                    transitionTimingFunction:
                      "cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-[rgba(22,38,30,0.08)] px-4 pb-4 pt-3 text-xs leading-relaxed text-[#16261E]/80">
                      <p>{st.summary}</p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md bg-[#16261E]/8 px-2.5 py-1 font-mono text-[10px] font-bold text-[#16261E]">
                          {st.batchCount}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#B93829]">
                          {st.pct}% flow milestone
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Live Detail Card */}
        <div className="rounded-2xl border border-white/12 bg-white/5 p-6 sm:p-8 lg:col-span-6">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-[#C8963E]/40 bg-[#C8963E]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#E5B869]">
              STAGE {current.step} · {current.metric}
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              ● AUTO-NOTIFIES NEXT
            </span>
          </div>

          <h3 className="mt-5 font-serif text-3xl font-semibold text-white sm:text-4xl">
            {current.name} Section
          </h3>
          <p className="mt-3 text-base leading-relaxed text-[#FAF8F3]/80">
            {current.summary}
          </p>

          <div className="mt-6 rounded-xl border border-white/10 bg-black/25 p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C8963E]">
              Database Automation
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              {current.output}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/production"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#B93829] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#9E2E21] active:scale-[0.97]"
            >
              Open Live {current.name} Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
