"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { SpmgLogo } from "@/components/SpmgLogo";
import { Lock, Mail, ArrowRight, Sparkles } from "lucide-react";

const DEMO_ACCOUNTS = [
  { role: "Admin / Owner", email: "owner@spmg.in", tag: "Full Access" },
  { role: "Manager", email: "manager@spmg.in", tag: "Operations" },
  { role: "Cutting Head", email: "cutting@spmg.in", tag: "Section Queue" },
  { role: "Stitching Head", email: "stitching@spmg.in", tag: "Section Queue" },
  { role: "QC Head", email: "qc@spmg.in", tag: "Inspection" },
  { role: "Accounts", email: "accounts@spmg.in", tag: "Billing & Payroll" },
  { role: "Employee", email: "employee@spmg.in", tag: "Attendance & Pay" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@spmg.in");
  const [password, setPassword] = useState("spmg2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        setError("Invalid email or password. Try a demo account below.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to sign in right now.");
      setLoading(false);
    }
  }

  async function quickLogin(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("spmg2026");
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email: demoEmail,
      password: "spmg2026",
      redirect: false,
    });
    if (!res?.error) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setError("Quick login failed.");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#FAF8F3] lg:grid-cols-12">
      {/* Left Brand Showcase */}
      <div className="hidden flex-col justify-between bg-[#16261E] p-10 text-[#FAF8F3] lg:col-span-5 lg:flex">
        <div className="flex items-center gap-3">
          <SpmgLogo size={42} light />
          <div>
            <p className="font-serif text-lg font-semibold tracking-wide text-white">
              Palani Murugan
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#C8963E]">
              GARMENTS • PALLIPALAYAM
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8963E]/40 bg-[#C8963E]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#E5B869]">
            <Sparkles className="h-3.5 w-3.5" />
            Role-Secured Atelier ERP
          </div>
          <h1 className="font-serif text-4xl font-semibold leading-[1.1]">
            Craftsmanship meets{" "}
            <span className="italic font-medium text-[#C8963E]">
              real-time ledger control.
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-[#FAF8F3]/75">
            Sign in with your department credentials to access live raw material
            ledgers, cutting-to-dispatch production queues, retail shop billing,
            and payroll.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-mono text-xl font-bold text-[#C8963E]">6</p>
              <p className="mt-1 text-xs text-[#FAF8F3]/75">
                Automated Production Stages
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-mono text-xl font-bold text-[#E07A5F]">30</p>
              <p className="mt-1 text-xs text-[#FAF8F3]/75">
                Connected ERP Modules
              </p>
            </div>
          </div>
        </div>

        <p className="font-mono text-[11px] text-[#FAF8F3]/50">
          Pallipalayam, Namakkal District, Tamil Nadu
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-md space-y-8">
          <div className="flex items-center gap-3 lg:hidden">
            <SpmgLogo size={38} />
            <div>
              <p className="text-sm font-extrabold text-[#0F172A]">
                Shri Palani Murugan Garments
              </p>
              <p className="text-xs text-[#C2593F]">Pallipalayam ERP</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              Welcome Back
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to access your role workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#C2593F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#C2593F] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1E293B] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to ERP"}
              <ArrowRight className="h-4 w-4 text-amber-400" />
            </button>
          </form>

          {/* One-Click Demo Role Switcher */}
          <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Instant Demo Role Login
              </p>
              <span className="font-mono text-[11px] text-slate-400">
                pass: spmg2026
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin(acc.email)}
                  className="flex items-center justify-between rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2 text-left transition hover:border-[#C2593F] hover:bg-white"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      {acc.role}
                    </p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {acc.email}
                    </p>
                  </div>
                  <span className="rounded-md bg-[#0F172A]/5 px-2 py-0.5 text-[10px] font-semibold text-[#C2593F]">
                    {acc.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
