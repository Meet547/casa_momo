import Link from "next/link";
import React from "react";

interface RollLinkProps {
  href: string;
  label: string;
  className?: string;
  external?: boolean;
}

export function RollLink({
  href,
  label,
  className = "",
  external = false,
}: RollLinkProps) {
  const content = (
    <>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {Array.from(label).map((char, idx) => (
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
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`wave-btn roll-link ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={`wave-btn roll-link ${className}`}>
      {content}
    </Link>
  );
}
