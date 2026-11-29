import type { ReactNode } from "react";

interface DetailHeaderProps {
  label: string;
  title: string;
  cover: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
}

export function DetailHeader({
  label,
  title,
  cover,
  meta,
  actions,
}: DetailHeaderProps) {
  return (
    <>
      <header className="flex flex-col items-center gap-6 md:flex-row md:items-end">
        <div className="size-48 shrink-0 md:size-56">{cover}</div>
        <div className="min-w-0 flex-1 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {label}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-5xl">
            {title}
          </h1>
          {meta ? <div className="mt-2 text-sm text-muted">{meta}</div> : null}
        </div>
      </header>
      {actions ? (
        <div className="my-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
          {actions}
        </div>
      ) : null}
    </>
  );
}
