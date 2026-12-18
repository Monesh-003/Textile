"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function MobileLandingNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(22,38,30,0.15)] bg-white text-[#16261E]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-40 border-b border-[rgba(22,38,30,0.1)] bg-[#FAF8F3] px-6 py-5 shadow-xl">
          <nav className="flex flex-col gap-3 text-sm font-semibold text-[#16261E]">
            <a
              href="#collection"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-white"
            >
              Collection
            </a>
            <a
              href="#process"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-white"
            >
              Process
            </a>
            <Link
              href="/production"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-white"
            >
              Floor Queue
            </Link>
            <Link
              href="/inventory"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-white"
            >
              Stock Ledger
            </Link>
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#16261E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
            >
              {isLoggedIn ? "Open Dashboard" : "Start An Order"}
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
