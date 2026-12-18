"use client";

import React, { useState } from "react";
import { RotateCw, Layers } from "lucide-react";

const LAYERS = [
  {
    name: "Fused Spread Collar",
    spec: "2-ply German interlining • 180°C steam set",
    color: "#E4E1D8",
    z: 65,
  },
  {
    name: "100% Combed Poplin Body",
    spec: "140 GSM • 60s × 60s high-density weave",
    color: "#8FA893",
    z: 35,
  },
  {
    name: "Mother-of-Pearl Trim & Thread",
    spec: "11-button placket • 14 SPI spun polyester",
    color: "#16261E",
    z: 5,
  },
];

export function Atelier3DShowcase() {
  const [angle, setAngle] = useState({ rx: 18, ry: -22 });
  const [exploded, setExploded] = useState(true);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setAngle({ rx: 16 - y * 24, ry: -18 + x * 36 });
  }

  return (
    <div className="rounded-3xl border border-[rgba(22,38,30,0.1)] bg-gradient-to-br from-[#F3EFE6] via-[#FAF8F3] to-[#EAE5D9] p-6 shadow-sm sm:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93829]">
            3D Garment Anatomy
          </p>
          <h2 className="font-serif text-3xl font-semibold leading-tight text-[#16261E] sm:text-4xl">
            Three layers of{" "}
            <span className="italic font-medium text-[#9C7A3C]">
              tailored precision.
            </span>
          </h2>
          <p className="text-sm leading-relaxed text-[#16261E]/75">
            Move your cursor across the 3D specimen to inspect how each Bill of
            Materials layer—collar interlining, combed cotton cloth, and thread
            &amp; buttons—comes together on the Pallipalayam floor.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setExploded(!exploded)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#16261E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#23392E] active:scale-[0.98]"
            >
              <Layers className="h-3.5 w-3.5 text-[#C8963E]" />
              {exploded ? "Collapse Layers" : "Explode 3D Layers"}
            </button>
            <button
              type="button"
              onClick={() => setAngle({ rx: 18, ry: -22 })}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[rgba(22,38,30,0.2)] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#16261E] transition hover:border-[#16261E]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Reset Angle
            </button>
          </div>
        </div>

        {/* Interactive 3D Perspective Stack */}
        <div
          onMouseMove={handleMove}
          onMouseLeave={() => setAngle({ rx: 18, ry: -22 })}
          className="relative flex h-80 items-center justify-center sm:h-96 lg:col-span-7"
          style={{ perspective: "1100px" }}
        >
          <div
            className="relative h-56 w-64 sm:h-64 sm:w-80"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${angle.rx}deg) rotateY(${angle.ry}deg)`,
              transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {LAYERS.map((layer, idx) => {
              const zOffset = exploded ? layer.z : idx * 6;
              const isDark = layer.color === "#16261E";
              return (
                <div
                  key={layer.name}
                  className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-black/10 p-5 shadow-2xl"
                  style={{
                    backgroundColor: layer.color,
                    color: isDark ? "#FAF8F3" : "#16261E",
                    transform: `translateZ(${zOffset}px)`,
                    transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-70">
                      Layer 0{idx + 1}
                    </span>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C8963E]" />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold sm:text-xl">
                      {layer.name}
                    </p>
                    <p className="mt-1 font-mono text-[11px] opacity-80">
                      {layer.spec}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
