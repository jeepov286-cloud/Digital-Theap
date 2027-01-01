import React from "react";
import { TemplateThemeId } from "@/types/theap";

export function LotusLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" stroke="url(#lotusGold)" strokeWidth="1.2" strokeOpacity="0.35" strokeDasharray="3 3" />
      <path
        d="M32 5C35.5 13.5 40 20 40 28.5C40 35 36.2 40 32 42.5C27.8 40 24 35 24 28.5C24 20 28.5 13.5 32 5Z"
        fill="url(#lotusGold)"
      />
      <path
        d="M32 42.5C25 40 17.5 34.5 13 23.5C20 23.5 25.5 27 29 33.5"
        stroke="url(#lotusGold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="rgba(212,175,90,0.22)"
      />
      <path
        d="M32 42.5C39 40 46.5 34.5 51 23.5C44 23.5 38.5 27 35 33.5"
        stroke="url(#lotusGold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="rgba(212,175,90,0.22)"
      />
      <path
        d="M9 38.5C17.5 38.5 24 42.5 32 48C40 42.5 46.5 38.5 55 38.5C49.5 49 40.5 54 32 55C23.5 54 14.5 49 9 38.5Z"
        fill="url(#lotusGold)"
        fillOpacity="0.92"
      />
      <circle cx="32" cy="58.5" r="2.2" fill="#C99A3C" />
      <defs>
        <linearGradient
          id="lotusGold"
          x1="9"
          y1="5"
          x2="55"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F0CE7B" />
          <stop offset="0.5" stopColor="#B8862D" />
          <stop offset="1" stopColor="#7C5616" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Intricate Traditional Khmer Kbach Phni Tes Corner Ornament */
export function KbachCorner({
  color = "#B8862D",
  secondaryColor = "#7A1C28",
  className = "w-16 h-16",
}: {
  color?: string;
  secondaryColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer double border */}
      <path d="M4 88V8C4 5.8 5.8 4 8 4H88" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 74V14C10 11.8 11.8 10 14 10H74" stroke={color} strokeWidth="1.2" strokeOpacity="0.7" />
      {/* Corner Lotus Bud */}
      <path
        d="M12 12C22 12 29 17 31 24C24 24 19 20 12 12Z"
        fill={secondaryColor}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M12 12C12 22 17 29 24 31C24 24 20 19 12 12Z"
        fill={color}
        fillOpacity="0.28"
        stroke={color}
        strokeWidth="1.5"
      />
      {/* Khmer Flame Scrollwork (Kbach Angor curls) */}
      <path
        d="M28 10C36 10 40 16 36 22C33 26 28 24 30 19C31.5 16 35 16 36 18"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M42 10C52 10 56 17 51 22C47 25 43 22 46 18"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M58 10C65 10 70 14 72 18"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M10 28C10 36 16 40 22 36C26 33 24 28 19 30C16 31.5 16 35 18 36"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10 42C10 52 17 56 22 51C25 47 22 43 18 46"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 58C10 65 14 70 18 72"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Pearl Dots */}
      <circle cx="15" cy="15" r="2.6" fill={color} />
      <circle cx="26" cy="26" r="2" fill={secondaryColor} fillOpacity="0.75" />
      <circle cx="48" cy="14" r="1.4" fill={color} />
      <circle cx="14" cy="48" r="1.4" fill={color} />
    </svg>
  );
}

/** Traditional Khmer Kbach Pediment / Prasat Arch Crown */
export function KhmerPrasatArch({
  goldColor = "#C99A3C",
  accentColor = "#7A1C28",
  className = "w-full max-w-[320px] h-20 mx-auto",
}: {
  goldColor?: string;
  accentColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left & Right Wings */}
      <path
        d="M18 76C48 76 68 56 96 42C124 28 150 22 180 8C210 22 236 28 264 42C292 56 312 76 342 76"
        stroke={goldColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M40 76C68 72 86 58 112 46C136 35 156 30 180 18C204 30 224 35 248 46C274 58 292 72 320 76"
        stroke={accentColor}
        strokeWidth="1.4"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Central Kbach Flame Spire */}
      <path
        d="M180 4C185 13 192 20 192 28C192 35 186.5 40 180 42C173.5 40 168 35 168 28C168 20 175 13 180 4Z"
        fill={goldColor}
        fillOpacity="0.28"
        stroke={goldColor}
        strokeWidth="1.8"
      />
      {/* Left & Right Flame Curls */}
      <path
        d="M150 28C144 22 136 24 134 31C132 37 139 40 143 35"
        stroke={goldColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M210 28C216 22 224 24 226 31C228 37 221 40 217 35"
        stroke={goldColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M114 44C106 38 97 42 96 49C95 55 103 57 107 52"
        stroke={goldColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M246 44C254 38 263 42 264 49C265 55 257 57 253 52"
        stroke={goldColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* End Wing Spirals */}
      <circle cx="20" cy="74" r="3" fill={goldColor} />
      <circle cx="340" cy="74" r="3" fill={goldColor} />
      <circle cx="180" cy="26" r="3.5" fill={accentColor} />
      <circle cx="126" cy="38" r="2" fill={goldColor} />
      <circle cx="234" cy="38" r="2" fill={goldColor} />
    </svg>
  );
}

/** Ornate Khmer Kbach Divider */
export function KbachDivider({
  color = "#B8862D",
  accentColor = "#7A1C28",
  className = "w-56 h-7 mx-auto",
}: {
  color?: string;
  accentColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 280 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 17H98M182 17H272"
        stroke={color}
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      {/* Left & Right Kbach Curls */}
      <path
        d="M114 17C108 10 100 10 98 17C96 23 103 25 107 20"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M166 17C172 10 180 10 182 17C184 23 177 25 173 20"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Center Lotus Diamond */}
      <path
        d="M140 4C145 10 151 13.5 159 17C151 20.5 145 24 140 30C135 24 129 20.5 121 17C129 13.5 135 10 140 4Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.5"
      />
      <circle cx="140" cy="17" r="3" fill={accentColor} />
      <circle cx="116" cy="17" r="2" fill={color} />
      <circle cx="164" cy="17" r="2" fill={color} />
      <circle cx="24" cy="17" r="1.8" fill={color} fillOpacity="0.7" />
      <circle cx="256" cy="17" r="1.8" fill={color} fillOpacity="0.7" />
    </svg>
  );
}

/** Repeating Khmer Pka Chan Border Strip */
export function KbachBorderStrip({
  color = "#C99A3C",
  bgColor = "#6E1423",
}: {
  color?: string;
  bgColor?: string;
}) {
  return (
    <div
      className="flex h-5 w-full items-center justify-center overflow-hidden border-y"
      style={{ backgroundColor: bgColor, borderColor: color }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 20" className="h-full w-full" preserveAspectRatio="none">
        {Array.from({ length: 20 }).map((_, idx) => {
          const x = idx * 20 + 10;
          return (
            <g key={idx}>
              <path
                d={`M${x} 2 L${x + 6} 10 L${x} 18 L${x - 6} 10 Z`}
                fill="none"
                stroke={color}
                strokeWidth="1.2"
                strokeOpacity="0.9"
              />
              <circle cx={x} cy={10} r="1.8" fill={color} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ThemePalette(theme: TemplateThemeId) {
  switch (theme) {
    case "blush-floral-arch":
      return {
        bgGradient: "from-[#FFF5F7] via-[#FCE5EA] to-[#F7D7DF]",
        cardBg: "bg-[#FFFBFD]",
        accent: "#A83B54",
        gold: "#C99A3C",
        royalBg: "#8B2942",
        royalLight: "#FDF0F3",
        border: "border-[#E9BAC4]",
        badgeBg: "bg-[#FCEEEF] text-[#8B2942]",
      };
    case "ivory-lotus-merit":
      return {
        bgGradient: "from-[#FFFDF4] via-[#FBF0D1] to-[#F4DFA9]",
        cardBg: "bg-[#FFFDF7]",
        accent: "#9E660E",
        gold: "#C99322",
        royalBg: "#855209",
        royalLight: "#FCF4DF",
        border: "border-[#E5C883]",
        badgeBg: "bg-[#FBF3DC] text-[#855209]",
      };
    case "emerald-house":
      return {
        bgGradient: "from-[#F3FBF7] via-[#E1F3E9] to-[#CCE8DA]",
        cardBg: "bg-[#FBFEFC]",
        accent: "#1F5E48",
        gold: "#C49535",
        royalBg: "#174B39",
        royalLight: "#E8F5EE",
        border: "border-[#B4D9C6]",
        badgeBg: "bg-[#E8F4ED] text-[#174B39]",
      };
    case "festive-celebration":
      return {
        bgGradient: "from-[#F4F8FD] via-[#E3ECF8] to-[#D1DFF2]",
        cardBg: "bg-[#FCFDFF]",
        accent: "#1F426B",
        gold: "#C99A3C",
        royalBg: "#183354",
        royalLight: "#E8F0FA",
        border: "border-[#BBD0EA]",
        badgeBg: "bg-[#E9F0F8] text-[#183354]",
      };
    case "khmer-royal-gold":
    default:
      return {
        bgGradient: "from-[#FFFBF2] via-[#FAECD2] to-[#F2DAB1]",
        cardBg: "bg-[#FFFDF8]",
        accent: "#7A1C28",
        gold: "#C6932E",
        royalBg: "#6E1423",
        royalLight: "#FDF4E3",
        border: "border-[#DFC287]",
        badgeBg: "bg-[#7A1C28] text-[#FCE9B8]",
      };
  }
}
