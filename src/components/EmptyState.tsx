import type { ReactNode } from "react";
import ScriptTitle from "@/components/ScriptTitle";

type Variant = "easel" | "bookmark" | "letter" | "search";

function Illustration({
  variant,
  compact,
}: {
  variant: Variant;
  compact: boolean;
}) {
  const common = {
    width: 160,
    height: 120,
    viewBox: "0 0 160 120",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: `h-auto text-accent ${compact ? "w-24" : "w-40"}`,
  };

  if (variant === "bookmark") {
    return (
      <svg {...common}>
        <path
          d="M52 14h56a4 4 0 0 1 4 4v88l-32-20-32 20V18a4 4 0 0 1 4-4z"
          className="fill-tag"
        />
        <path
          d="M80 36l4.2 8.5 9.3 1.3-6.75 6.6 1.6 9.3L80 57.2l-8.35 4.5 1.6-9.3-6.75-6.6 9.3-1.3z"
          className="fill-accent"
          strokeWidth={0}
        />
        <path d="M26 30l6 6M134 24l-6 6M24 70h8M128 74h8" />
      </svg>
    );
  }

  if (variant === "letter") {
    return (
      <svg {...common}>
        <rect
          x="28"
          y="38"
          width="104"
          height="66"
          rx="8"
          className="fill-tag"
        />
        <path d="M28 46l52 36 52-36" />
        <path
          d="M80 28c-6-8-16-2-10 6l10 9 10-9c6-8-4-14-10-6z"
          className="fill-accent"
          strokeWidth={0}
        />
      </svg>
    );
  }

  if (variant === "search") {
    return (
      <svg {...common}>
        <circle cx="70" cy="52" r="30" className="fill-tag" />
        <path d="M92 74l30 30" strokeWidth={6} />
        <path d="M54 52q8-10 16 0t16 0" />
        <path d="M130 20l6 6M26 92l6-4M132 60h8" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="30" y="12" width="100" height="78" rx="8" />
      <rect
        x="40"
        y="22"
        width="80"
        height="58"
        rx="3"
        className="fill-tag"
        strokeWidth={0}
      />
      <circle cx="66" cy="42" r="7" className="fill-accent" strokeWidth={0} />
      <path d="M40 72l28-20 20 14 14-10 18 16" />
      <path d="M50 90l-10 24M110 90l10 24M80 90v24" />
      <path d="M118 8c8-10 20-8 26 0" />
    </svg>
  );
}

export default function EmptyState({
  variant,
  title,
  text,
  action,
  compact = false,
}: {
  variant: Variant;
  title: string;
  text: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  const Heading = compact ? "h3" : "h2";
  return (
    <div
      className={`mx-auto flex max-w-md flex-col items-center text-center ${
        compact ? "gap-3 py-8" : "gap-4 py-14"
      }`}
    >
      <Illustration variant={variant} compact={compact} />
      <Heading
        className={`font-display uppercase tracking-tight ${compact ? "text-2xl" : "text-3xl"}`}
      >
        <ScriptTitle text={title} />
      </Heading>
      <p className="text-muted">{text}</p>
      {action}
    </div>
  );
}