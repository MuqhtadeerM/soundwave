import { Children, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ShelfProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  loading?: boolean;
  emptyText?: string;
}

export function Shelf({
  title,
  children,
  action,
  loading = false,
  emptyText,
}: ShelfProps) {
  const items = Children.toArray(children);

  return (
    <section aria-label={title} className="mb-10 min-w-0">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight md:text-2xl">
          {title}
        </h2>
        {action}
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="w-40 shrink-0 rounded-2xl bg-surface p-3 md:w-44"
            >
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="mt-3 h-4 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">{emptyText ?? "Nothing here yet."}</p>
      ) : (
        <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
          {items.map((child, i) => (
            <div key={i} className="w-40 shrink-0 snap-start md:w-44">
              {child}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
