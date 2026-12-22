"use client";

import Link from "next/link";
import React from "react";

interface WaveButtonProps {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  label: string;
  variant?: "primary" | "light" | "outline" | "terracotta";
  size?: "sm" | "md" | "lg";
  showArrow?: boolean;
  pulse?: boolean;
  className?: string;
  disabled?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<WaveButtonProps["variant"]>, string> = {
  primary: "bg-[#343520] text-[#FFF0CA] hover:bg-[#424329]",
  light: "bg-[#FFF0CA] text-[#0E1201] hover:bg-[#F5E2B3]",
  outline:
    "bg-transparent text-[#FFF0CA] border border-[#FFF0CA]/30 hover:border-[#FFF0CA]",
  terracotta: "bg-[#BC6F45] text-[#FFF0CA] hover:bg-[#c97b50]",
};

const SIZE_CLASSES: Record<NonNullable<WaveButtonProps["size"]>, string> = {
  sm: "px-[10px] py-[7px] text-[15px] md:text-[17px] leading-[1.2] min-h-[36px]",
  md: "px-[16px] py-[12px] text-[15px] md:text-[17px] leading-[1.2] min-h-[44px]",
  lg: "px-[20px] py-[16px] text-[15px] md:text-[17px] leading-[1.2] min-h-[52px]",
};

function DiagonalArrowSvg() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1.5 8.5L8.5 1.5M8.5 1.5H2.5M8.5 1.5V7.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

function WaveContent({
  label,
  showArrow,
}: {
  label: string;
  showArrow: boolean;
}) {
  const cleanLabel = label.replace(/\s*↗\s*$/, "");

  return (
    <>
      <span className="sr-only">{cleanLabel}</span>
      <span aria-hidden="true" className="inline-flex items-center gap-2">
        <span className="inline-flex items-center">
          {Array.from(cleanLabel).map((char, idx) => (
            <span key={idx} className="wave-btn-char">
              <span
                className="wave-btn-char-inner flex flex-col"
                style={{ ["--char-index" as string]: idx }}
              >
                <span>{char === " " ? "\u00A0" : char}</span>
                <span className="absolute top-full left-0">
                  {char === " " ? "\u00A0" : char}
                </span>
              </span>
            </span>
          ))}
        </span>

        {showArrow && (
          <span className="casa-arrow-box">
            <span className="casa-arrow-primary">
              <DiagonalArrowSvg />
            </span>
            <span className="casa-arrow-secondary">
              <DiagonalArrowSvg />
            </span>
          </span>
        )}
      </span>
    </>
  );
}

export function WaveButton({
  href,
  onClick,
  type = "button",
  label,
  variant = "light",
  size = "md",
  showArrow = true,
  pulse = false,
  className = "",
  disabled = false,
}: WaveButtonProps) {
  const hasExplicitArrow = label.includes("↗") || showArrow;
  const baseClasses = `wave-btn inline-flex items-center justify-center rounded-[2px] tracking-[0em] transition-colors duration-300 cursor-pointer ${
    VARIANT_CLASSES[variant]
  } ${SIZE_CLASSES[size]} ${pulse ? "casa-pulse-ring" : ""} ${className}`;

  if (href) {
    if (href.startsWith("http")) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClasses}
        >
          <WaveContent label={label} showArrow={hasExplicitArrow} />
        </a>
      );
    }
    return (
      <Link href={href} className={baseClasses}>
        <WaveContent label={label} showArrow={hasExplicitArrow} />
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <WaveContent label={label} showArrow={hasExplicitArrow} />
    </button>
  );
}
