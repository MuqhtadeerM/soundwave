import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "./empty-state";

interface NotFoundStateProps {
  title: string;
  backHref: string;
  backLabel: string;
}

export function NotFoundState({
  title,
  backHref,
  backLabel,
}: NotFoundStateProps) {
  return (
    <EmptyState
      icon={SearchX}
      title={title}
      description="It may have been moved or never existed."
    >
      <Link
        href={backHref}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white"
      >
        {backLabel}
      </Link>
    </EmptyState>
  );
}
