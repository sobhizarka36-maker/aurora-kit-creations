import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type GridDensity = "comfortable" | "compact";

export function AssetGrid({
  children,
  density = "comfortable",
  className,
}: {
  children: ReactNode;
  density?: GridDensity;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-4",
        density === "comfortable"
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
        className,
      )}
    >
      {children}
    </div>
  );
}
