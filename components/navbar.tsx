import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

const NAV = [
  { href: "/", label: "首页" },
  { href: "/about/", label: "自我介绍" },
  { href: "/fiction/", label: "文章" },
  { href: "/play/", label: "游戏" },
];

export function Navbar() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-2xl items-baseline justify-between px-6 py-6">
        <Link
          href="/"
          className="text-xl font-semibold text-foreground no-underline hover:no-underline"
        >
          {SITE_NAME}
        </Link>
        <nav className="flex gap-4 text-sm">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-muted-foreground no-underline hover:text-foreground hover:no-underline"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
