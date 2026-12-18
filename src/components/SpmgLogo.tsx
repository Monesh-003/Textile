import React from "react";

export function SpmgLogo({
  size = 36,
  light = false,
}: {
  size?: number;
  light?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Shri Palani Murugan Garments Emblem"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill={light ? "#1E293B" : "#0F172A"}
        stroke="#C8963E"
        strokeWidth="1.5"
      />
      {/* Stylized Loom Warp & Weft + Shirt Collar */}
      <path
        d="M12 13L17 10L20 14L23 10L28 13V29C28 29.5523 27.5523 30 27 30H13C12.4477 30 12 29.5523 12 29V13Z"
        stroke="#FAF8F5"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M17 10L20 17L23 10"
        stroke="#C2593F"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="21" r="1.2" fill="#C8963E" />
      <circle cx="20" cy="25.5" r="1.2" fill="#C8963E" />
    </svg>
  );
}
