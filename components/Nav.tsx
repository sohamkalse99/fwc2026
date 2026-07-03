import Link from "next/link";

const LINKS = [
  { href: "/", label: "Bracket" },
  { href: "/groups", label: "Groups" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/about", label: "About" },
];

export function Nav() {
  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <span className="text-sm font-semibold tracking-tight">World Cup Arena</span>
        <nav className="flex gap-5 text-sm text-black/60 dark:text-white/60">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-black dark:hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
