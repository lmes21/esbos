import type { ReactNode } from "react";
import ScriptTitle from "@/components/ScriptTitle";

type Variant = "easel" | "bookmark" | "letter";

function Illustration({ variant }: { variant: Variant }) {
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
    className: "text-accent",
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
}: {
  variant: Variant;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-14 text-center">
      <Illustration variant={variant} />
      <h2 className="font-display text-3xl uppercase tracking-tight">
        <ScriptTitle text={title} />
      </h2>
      <p className="text-muted">{text}</p>
      {action}
    </div>
  );
}