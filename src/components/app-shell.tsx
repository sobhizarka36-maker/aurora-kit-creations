import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Shapes,
  Clapperboard,
  Palette,
  Ruler,
  Sparkles,
  Heart,
  History,
  Download,
  PanelRightClose,
  PanelRightOpen,
  Menu,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GlobalSearch } from "@/components/global-search";

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const sections: NavSection[] = [
  {
    title: "الرئيسية",
    items: [{ to: "/", label: "لوحة التحكم", icon: <LayoutDashboard className="size-4" /> }],
  },
  {
    title: "الأصول",
    items: [
      { to: "/icons", label: "الأيقونات", icon: <Shapes className="size-4" /> },
      { to: "/video-templates", label: "قوالب الفيديو", icon: <Clapperboard className="size-4" /> },
      { to: "/colors", label: "الألوان والتدرجات", icon: <Palette className="size-4" /> },
      { to: "/sizes", label: "المقاسات والأبعاد", icon: <Ruler className="size-4" /> },
    ],
  },
  {
    title: "الأدوات",
    items: [{ to: "/ideas", label: "مولّد الأفكار", icon: <Sparkles className="size-4" /> }],
  },
  {
    title: "مكتبتي",
    items: [
      { to: "/favorites", label: "المفضلة", icon: <Heart className="size-4" /> },
      { to: "/recent", label: "شوهدت مؤخراً", icon: <History className="size-4" /> },
      { to: "/downloads", label: "التنزيلات", icon: <Download className="size-4" /> },
    ],
  },
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-black text-primary-foreground">
        A
      </span>
      {!compact && (
        <span className="text-lg font-black tracking-tight text-foreground">
          Aurora<span className="text-primary">Kit</span>
        </span>
      )}
    </Link>
  );
}

function SidebarNav({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {sections.map((section) => (
        <div key={section.title}>
          {!compact && (
            <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </p>
          )}
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={compact ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      compact && "justify-center px-0",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {item.icon}
                    {!compact && item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar (right side in RTL) */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-l border-border bg-card/50 md:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center border-b border-border px-4",
            collapsed && "justify-center px-0",
          )}
        >
          <Logo compact={collapsed} />
        </div>
        <SidebarNav compact={collapsed} />
        <div className="border-t border-border p-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={collapsed ? "توسيع الشريط الجانبي" : "طي الشريط الجانبي"}
          >
            {collapsed ? (
              <PanelRightOpen className="size-4" />
            ) : (
              <PanelRightClose className="size-4" />
            )}
            {!collapsed && <span>طي القائمة</span>}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-64 flex-col border-l border-border bg-card">
            <div className="flex h-14 items-center border-b border-border px-4">
              <Logo />
            </div>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md">
          <button
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="فتح القائمة"
          >
            <Menu className="size-5" />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Search className="size-4" />
            <span>بحث في AuroraKit…</span>
            <kbd className="ms-auto hidden rounded border border-border px-1.5 text-[10px] sm:inline">
              /
            </kbd>
          </button>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="border-t border-border px-6 py-5 text-center text-xs text-muted-foreground">
          AuroraKit © 2026 — منصة أصول التصميم للمصممين العرب
        </footer>
      </div>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
