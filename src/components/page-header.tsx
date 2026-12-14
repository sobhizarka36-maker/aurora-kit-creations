import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  count,
  actions,
}: {
  title: string;
  description?: string;
  count?: number;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {title}
          {typeof count === "number" && (
            <span className="ms-2 rounded-full bg-accent px-2.5 py-0.5 align-middle text-xs font-bold text-muted-foreground">
              {count}
            </span>
          )}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
