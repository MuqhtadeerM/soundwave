import Link from "next/link";
import { hueFromString } from "@/lib/utils/color";

export function BrowseTile({ title, href }: { title: string; href: string }) {
  const hue = hueFromString(title);
  return (
    <Link
      href={href}
      style={{
        backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 50) % 360} 65% 28%))`,
      }}
      className="flex h-24 items-end rounded-2xl p-4 text-lg font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] md:h-28"
    >
      {title}
    </Link>
  );
}
