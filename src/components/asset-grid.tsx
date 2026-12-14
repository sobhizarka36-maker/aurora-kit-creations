import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type GridDensity = "comfortable" | "compact";

export function AssetGrid({
  children,
  density = "comfortable",
  variant = "cards",
  className,
}: {
  children: ReactNode;
  density?: GridDensity;
  /** "icons" packs small square glyphs densely; "cards" is for richer cards. */
  variant?: "icons" | "cards";
  className?: string;
}) {
  const columns =
    variant === "icons"
      ? density === "comfortable"
        ? "grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        : "grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10"
      : density === "comfortable"
        ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
        : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6";
  return <div className={cn("grid gap-2.5 sm:gap-4", columns, className)}>{children}</div>;
}
