"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

const MONTHLY_DATA = [
  { month: "Jul", revenue: 312000, shirts: 440 },
  { month: "Aug", revenue: 368000, shirts: 510 },
  { month: "Sep", revenue: 415000, shirts: 580 },
  { month: "Oct", revenue: 492000, shirts: 690 },
  { month: "Nov", revenue: 445000, shirts: 620 },
  { month: "Dec", revenue: 528000, shirts: 740 },
];

const FABRIC_MIX = [
  { name: "Cotton Poplin", units: 420 },
  { name: "Giza Twill", units: 310 },
  { name: "Linen Blend", units: 195 },
  { name: "Oxford Check", units: 145 },
];

export function DashboardCharts() {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Monthly Revenue & Output */}
      <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Monthly Revenue &amp; Shirt Output
            </h3>
            <p className="text-xs text-slate-500">
              6-month production and wholesale billing trend (INR)
            </p>
          </div>
          <span className="rounded-lg bg-[#FAF8F5] border border-[#E7E2DA] px-3 py-1 font-mono text-xs font-semibold text-[#C2593F]">
            H2 2026
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY_DATA}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C2593F" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#C2593F" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E2DA" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E7E2DA",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue (₹)"
                stroke="#C2593F"
                strokeWidth={2.5}
                fill="url(#revGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fabric Demand Breakdown */}
      <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-4">
        <div className="mb-5">
          <h3 className="text-base font-bold text-[#0F172A]">
            Top Fabrics (Units)
          </h3>
          <p className="text-xs text-slate-500">
            Shirts manufactured by cloth weave
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={FABRIC_MIX} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E2DA" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={98}
                tick={{ fontSize: 12, fill: "#0F172A", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E7E2DA",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="units"
                name="Shirts"
                fill="#0F172A"
                radius={[0, 8, 8, 0]}
                barSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
