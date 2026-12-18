"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Layers, ChevronDown } from "lucide-react";

const STAGES = [
  "CUTTING",
  "STITCHING",
  "IRONING",
  "QC",
  "PACKING",
  "DISPATCH",
] as const;

interface JobItem {
  id: string;
  jobNumber: string;
  targetQty: number;
  rejectedQty: number;
  currentStage: string;
  status: string;
  order: {
    orderNumber: string;
    customer: { shopName: string; city: string };
  };
}

export function ProductionBoard({
  jobs,
  focusStage,
}: {
  jobs: JobItem[];
  focusStage?: string;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(
    jobs[0]?.id ?? null
  );
  const [banner, setBanner] = useState<string | null>(null);

  const visibleStages = focusStage
    ? STAGES.filter((s) => s === focusStage)
    : STAGES;

  const activeJobs = jobs.filter((j) => j.status === "ACTIVE");
  const avgProgress =
    activeJobs.length > 0
      ? Math.round(
          activeJobs.reduce((sum, j) => {
            const idx = STAGES.indexOf(
              j.currentStage as (typeof STAGES)[number]
            );
            return sum + (((idx + 1) / STAGES.length) * 100);
          }, 0) / activeJobs.length
        )
      : 100;

  async function advanceStage(jobId: string) {
    setBusyId(jobId);
    setBanner(null);
    try {
      const res = await fetch("/api/production/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, rejectedQty: 0 }),
      });
      const data = await res.json();
      if (res.ok) {
        setBanner(
          `Batch advanced from ${data.previousStage} to ${data.nextStage}. Next section notified.`
        );
        router.refresh();
      } else {
        setBanner(data.error ?? "Unable to advance stage");
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Live Floor Progress Overview */}
      <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Real-Time Floor Flow ({activeJobs.length} Active Batches)
            </span>
          </div>
          <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
            {avgProgress}% Overall Progress
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3EFE8]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#16261E] via-[#C2593F] to-emerald-500"
            style={{
              width: `${avgProgress}%`,
              transition: "width 650ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        </div>
      </div>

      {banner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      <div
        className={`grid gap-4 ${
          focusStage
            ? "grid-cols-1 max-w-2xl"
            : "sm:grid-cols-2 xl:grid-cols-3"
        }`}
      >
        {visibleStages.map((stage, idx) => {
          const stageJobs = activeJobs.filter(
            (j) => j.currentStage === stage
          );
          return (
            <div
              key={stage}
              className="flex flex-col rounded-2xl border border-[#E7E2DA] bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#E7E2DA] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#16261E] font-mono text-[11px] font-bold text-amber-400">
                    {focusStage ? "01" : `0${idx + 1}`}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">
                    {stage}
                  </h3>
                </div>
                <span className="rounded-full bg-[#FAF8F5] border border-[#E7E2DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#C2593F]">
                  {stageJobs.length} active
                </span>
              </div>

              <div className="space-y-3">
                {stageJobs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#E7E2DA] bg-[#FAF8F5]/60 p-6 text-center text-xs text-slate-400">
                    No batches currently in {stage}
                  </div>
                ) : (
                  stageJobs.map((job) => {
                    const isExpanded = expandedJobId === job.id;
                    const stageIndex = STAGES.indexOf(
                      job.currentStage as (typeof STAGES)[number]
                    );
                    const pct = Math.round(
                      ((stageIndex + 1) / STAGES.length) * 100
                    );

                    return (
                      <div
                        key={job.id}
                        className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] transition-all duration-300"
                        style={{
                          transitionTimingFunction:
                            "cubic-bezier(0.34, 1.56, 0.64, 1)",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJobId(isExpanded ? null : job.id)
                          }
                          aria-expanded={isExpanded}
                          className="flex w-full items-center justify-between p-3.5 text-left"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#0F172A]">
                                {job.jobNumber}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-600">
                                <Layers className="h-3 w-3 text-[#C2593F]" />
                                {job.targetQty} pcs
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-slate-800">
                              {job.order.customer.shopName}
                            </p>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${
                              isExpanded ? "rotate-180 text-[#C2593F]" : ""
                            }`}
                            style={{
                              transitionTimingFunction:
                                "cubic-bezier(0.34, 1.56, 0.64, 1)",
                            }}
                          />
                        </button>

                        {/* Spring Expandable Batch Progress & Action */}
                        <div
                          className="grid transition-all duration-400"
                          style={{
                            gridTemplateRows: isExpanded ? "1fr" : "0fr",
                            transitionTimingFunction:
                              "cubic-bezier(0.34, 1.56, 0.64, 1)",
                          }}
                        >
                          <div className="overflow-hidden">
                            <div className="border-t border-[#E7E2DA] px-3.5 pb-3.5 pt-3">
                              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                <span className="text-slate-500">
                                  Order {job.order.orderNumber} •{" "}
                                  {job.order.customer.city}
                                </span>
                                <span className="font-mono font-bold text-[#0F172A]">
                                  {pct}%
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                <div
                                  className="h-full rounded-full bg-[#C2593F]"
                                  style={{
                                    width: `${pct}%`,
                                    transition:
                                      "width 550ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                                  }}
                                />
                              </div>

                              <button
                                type="button"
                                disabled={busyId === job.id}
                                onClick={() => advanceStage(job.id)}
                                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#16261E] py-2 text-xs font-bold text-white transition hover:bg-[#C2593F] active:scale-[0.98] disabled:opacity-60"
                              >
                                {busyId === job.id
                                  ? "Updating..."
                                  : stage === "DISPATCH"
                                    ? "Complete & Add to Stock"
                                    : "Complete Stage & Notify Next"}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
