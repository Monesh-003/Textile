"use client";

import React, { useEffect, useState } from "react";

export function StitchThreadOverlay() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pathLength = 1800;
  const dashOffset = pathLength * (1 - Math.min(1, progress * 1.15 + 0.12));

  // Needle position travels smoothly along the vertical viewport as you scroll
  const needleTopPct = 14 + progress * 72;
  const needleLeftPct = 50 + Math.sin(progress * Math.PI * 2.5) * 34;
  const needleRotate = Math.cos(progress * Math.PI * 2.5) * 28;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden lg:block"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 1600"
        fill="none"
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="thread3dShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="4"
              dy="8"
              stdDeviation="5"
              floodColor="#16261E"
              floodOpacity="0.24"
            />
          </filter>
          <linearGradient id="thread3dGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D94836" />
            <stop offset="50%" stopColor="#B93829" />
            <stop offset="100%" stopColor="#8F2418" />
          </linearGradient>
        </defs>

        {/* Soft 3D depth shadow strand */}
        <path
          d="M-20 132 C 320 272, 640 202, 980 292 C 1280 372, 1340 592, 920 722 C 520 842, 140 802, 180 1072 C 220 1312, 880 1292, 1460 1472"
          stroke="rgba(22, 38, 30, 0.14)"
          strokeWidth="5"
          strokeDasharray="12 8"
          strokeLinecap="round"
          style={{
            strokeDashoffset: dashOffset * 0.25,
            transition: "stroke-dashoffset 80ms linear",
          }}
        />

        {/* Primary 3D Crimson Thread */}
        <path
          d="M-20 120 C 320 260, 640 190, 980 280 C 1280 360, 1340 580, 920 710 C 520 830, 140 790, 180 1060 C 220 1300, 880 1280, 1460 1460"
          stroke="url(#thread3dGrad)"
          strokeWidth="3"
          strokeDasharray="12 8"
          strokeLinecap="round"
          filter="url(#thread3dShadow)"
          style={{
            strokeDashoffset: dashOffset * 0.25,
            opacity: 0.72,
            transition: "stroke-dashoffset 80ms linear",
          }}
        />

        {/* Brass highlight filament for 3D twist */}
        <path
          d="M-20 118 C 320 258, 640 188, 980 278 C 1280 358, 1340 578, 920 708 C 520 828, 140 788, 180 1058 C 220 1298, 880 1278, 1460 1458"
          stroke="#E5B869"
          strokeWidth="1"
          strokeDasharray="4 16"
          strokeLinecap="round"
          style={{
            strokeDashoffset: dashOffset * 0.25,
            opacity: 0.6,
            transition: "stroke-dashoffset 80ms linear",
          }}
        />
      </svg>

      {/* Floating 3D Metallic Sewing Needle */}
      <div
        className="absolute transition-all duration-150 ease-out"
        style={{
          top: `${needleTopPct}%`,
          left: `${needleLeftPct}%`,
          transform: `translate(-50%, -50%) rotate(${needleRotate}deg)`,
          filter: "drop-shadow(0 10px 14px rgba(22,38,30,0.28))",
        }}
      >
        <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
          <defs>
            <linearGradient id="needleSteel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <path
            d="M8 38L36 6C37.5 4.5 40 5.5 39 7.5L13 40L8 38Z"
            fill="url(#needleSteel)"
          />
          <ellipse
            cx="35"
            cy="9"
            rx="1.2"
            ry="2.6"
            transform="rotate(42 35 9)"
            fill="#16261E"
          />
        </svg>
      </div>
    </div>
  );
}

export function ShirtIllustration({
  color,
  collarColor,
}: {
  color: string;
  collarColor: string;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      className="h-44 w-44 drop-shadow-[0_18px_22px_rgba(22,38,30,0.22)] transition-transform duration-300 group-hover:scale-105"
      aria-hidden="true"
    >
      {/* Subtle 3D floor shadow */}
      <ellipse cx="110" cy="198" rx="54" ry="8" fill="rgba(22,38,30,0.14)" />
      {/* Shirt Body & Sleeves */}
      <path
        d="M72 44L34 62L48 102L68 95V178C68 182.418 71.5817 186 76 186H144C148.418 186 152 182.418 152 178V95L172 102L186 62L148 44L126 36H94L72 44Z"
        fill={color}
      />
      {/* 3D Side Shading */}
      <path
        d="M140 42L148 44L186 62L172 102L152 95V178C152 182.418 148.418 186 144 186H136V42H140Z"
        fill="rgba(0,0,0,0.08)"
      />
      {/* Placket */}
      <rect x="106" y="64" width="8" height="122" fill="rgba(255,255,255,0.16)" />
      {/* Collar */}
      <path
        d="M84 40L110 66L136 40L124 32H96L84 40Z"
        fill={collarColor}
      />
      <path
        d="M84 40L96 58L110 48L124 58L136 40"
        stroke="rgba(0,0,0,0.08)"
        strokeWidth="1.5"
      />
      {/* Chest Pocket */}
      <path
        d="M124 84H142V104L133 110L124 104V84Z"
        fill="rgba(255,255,255,0.14)"
        stroke="rgba(0,0,0,0.08)"
        strokeWidth="1.2"
      />
      {/* Buttons */}
      {[76, 98, 120, 142, 164].map((cy) => (
        <circle key={cy} cx="110" cy={cy} r="2.2" fill="#FAF8F3" />
      ))}
    </svg>
  );
}
