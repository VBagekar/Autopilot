"use client";

import { usePathname } from "next/navigation";

function NavItem({
  href,
  label,
  current,
}: {
  href: string;
  label: string;
  current?: boolean;
}) {
  return (
    <a
      href={href}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
        current
          ? "bg-accent/10 text-accent"
          : "text-foreground/60 hover:text-foreground hover:bg-white/5"
      }`}
    >
      {label}
    </a>
  );
}

export function NavBar() {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Dashboard" },
    { href: "/planner", label: "Planner" },
    { href: "/inventory", label: "Inventory" },
    { href: "/approvals", label: "Approvals" },
  ];

  return (
    <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
      {items.map((item) => (
        <NavItem
          key={item.href}
          href={item.href}
          label={item.label}
          current={pathname === item.href}
        />
      ))}
    </nav>
  );
}
