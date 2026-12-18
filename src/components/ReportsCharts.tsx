"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const PROFIT_PER_SHIRT = [
  { design: "Classic Poplin", cost: 390, selling: 680 },
  { design: "Deep Indigo Twill", cost: 460, selling: 790 },
  { design: "Terracotta Linen", cost: 510, selling: 860 },
];

export function ReportsCharts() {
  return (
    <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
      <div className="mb-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          Profit Per Shirt (Material + Labour Cost vs Selling Price)
        </h2>
        <p className="text-xs text-slate-500">
          Unit economics across flagship Pallipalayam shirt lines (INR)
        </p>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={PROFIT_PER_SHIRT}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E7E2DA" />
            <XAxis
              dataKey="design"
              tick={{ fontSize: 12, fill: "#0F172A" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E7E2DA",
                fontSize: "12px",
              }}
            />
            <Legend />
            <Bar
              dataKey="cost"
              name="Cost Price (₹)"
              fill="#0F172A"
              radius={[6, 6, 0, 0]}
              barSize={32}
            />
            <Bar
              dataKey="selling"
              name="Selling Price (₹)"
              fill="#C2593F"
              radius={[6, 6, 0, 0]}
              barSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
