"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShirtIllustration } from "./StitchThreadOverlay";
import { ArrowUpRight } from "lucide-react";

interface Swatch {
  name: string;
  code: string;
  color: string;
  collar: string;
}

interface ShirtItem {
  id: string;
  fabric: string;
  title: string;
  desc: string;
  price: string;
  swatches: Swatch[];
}

const SHIRTS: ShirtItem[] = [
  {
    id: "oxford",
    fabric: "COTTON OXFORD · 140 GSM",
    title: "Oxford Classic",
    desc: "Structured everyday weave with a soft hand-feel, fused spread collar, and reinforced side gussets.",
    price: "₹450",
    swatches: [
      { name: "Sage", code: "SAGE · SPM / 26", color: "#8FA893", collar: "#B5C9B8" },
      { name: "Ivory", code: "IVORY · SPM / 26", color: "#E4E1D8", collar: "#FAF8F3" },
      { name: "Sky", code: "SKY · SPM / 26", color: "#8EAEC4", collar: "#B8CFE0" },
    ],
  },
  {
    id: "linen",
    fabric: "PURE LINEN BLEND · 160 GSM",
    title: "Linen Regular",
    desc: "Breathable Pallipalayam flax-cotton blend tailored for warm weather with mother-of-pearl buttons.",
    price: "₹550",
    swatches: [
      { name: "Ivory", code: "IVORY · SPM / 26", color: "#E4E1D8", collar: "#FAF8F3" },
      { name: "Terracotta", code: "TERRA · SPM / 26", color: "#B8533A", collar: "#D47862" },
      { name: "Sand", code: "SAND · SPM / 26", color: "#CBB89D", collar: "#E4D7C3" },
    ],
  },
  {
    id: "indigo",
    fabric: "100% COMBED TWILL · 150 GSM",
    title: "Everyday Indigo",
    desc: "Crisp diagonal twill drape engineered for all-day retail durability and colourfast wash retention.",
    price: "₹400",
    swatches: [
      { name: "Indigo", code: "INDIGO · SPM / 26", color: "#334D6E", collar: "#557499" },
      { name: "Forest", code: "FOREST · SPM / 26", color: "#264034", collar: "#406352" },
      { name: "Charcoal", code: "SLATE · SPM / 26", color: "#383E47", collar: "#5A626E" },
    ],
  },
];

export function CollectionShowcase() {
  const [selectedIdx, setSelectedIdx] = useState<Record<string, number>>({
    oxford: 0,
    linen: 0,
    indigo: 0,
  });
  const [tilt, setTilt] = useState<Record<string, { rx: number; ry: number }>>({});

  function handleMove(id: string, e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt((prev) => ({
      ...prev,
      [id]: { rx: -y * 12, ry: x * 14 },
    }));
  }

  function handleLeave(id: string) {
    setTilt((prev) => ({ ...prev, [id]: { rx: 0, ry: 0 } }));
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {SHIRTS.map((shirt) => {
        const activeIdx = selectedIdx[shirt.id] ?? 0;
        const activeSwatch = shirt.swatches[activeIdx];
        const t = tilt[shirt.id] ?? { rx: 0, ry: 0 };

        return (
          <div
            key={shirt.id}
            onMouseMove={(e) => handleMove(shirt.id, e)}
            onMouseLeave={() => handleLeave(shirt.id)}
            style={{
              transform: `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
              transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              transformStyle: "preserve-3d",
            }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[rgba(22,38,30,0.09)] bg-white shadow-sm hover:shadow-2xl"
          >
            {/* 3D Visual Stage */}
            <div className="relative flex h-56 items-center justify-center bg-gradient-to-b from-[#EDEBE4] to-[#DFDCD0] p-6 sm:h-68">
              <div
                style={{
                  transform: "translateZ(28px)",
                  transition: "transform 220ms ease-out",
                }}
              >
                <ShirtIllustration
                  color={activeSwatch.color}
                  collarColor={activeSwatch.collar}
                />
              </div>
              <span className="absolute bottom-3.5 left-4 rounded-md bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#16261E] backdrop-blur-xs">
                {activeSwatch.code}
              </span>
              <span className="absolute right-4 top-3.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#16261E]/55">
                {activeSwatch.name} • 3D
              </span>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#9C7A3C]">
                    {shirt.fabric}
                  </p>
                  {/* Interactive Swatches */}
                  <div
                    className="flex items-center gap-1.5"
                    role="group"
                    aria-label={`Colour swatches for ${shirt.title}`}
                  >
                    {shirt.swatches.map((sw, idx) => {
                      const isSelected = idx === activeIdx;
                      return (
                        <button
                          key={sw.name}
                          type="button"
                          onClick={() =>
                            setSelectedIdx((prev) => ({
                              ...prev,
                              [shirt.id]: idx,
                            }))
                          }
                          title={sw.name}
                          aria-label={`Select ${sw.name} colour`}
                          className={`h-5 w-5 rounded-full border transition duration-150 ${
                            isSelected
                              ? "scale-110 border-[#16261E] ring-2 ring-[#16261E]/25"
                              : "border-black/15 opacity-75 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: sw.color }}
                        />
                      );
                    })}
                  </div>
                </div>

                <h3 className="mt-2.5 font-serif text-2xl font-semibold text-[#16261E]">
                  {shirt.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#16261E]/70">
                  {shirt.desc}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[rgba(22,38,30,0.08)] pt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif text-2xl font-bold text-[#16261E]">
                    {shirt.price}
                  </span>
                  <span className="font-mono text-[11px] text-[#16261E]/55">
                    / shirt • bulk
                  </span>
                </div>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#16261E]/8 px-3 py-1.5 font-mono text-[11px] font-bold text-[#16261E] transition hover:bg-[#16261E] hover:text-white"
                >
                  Order <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
