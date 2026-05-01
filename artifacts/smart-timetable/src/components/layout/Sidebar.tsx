import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  DoorOpen,
  Users,
  BookOpen,
  UserCheck,
  Clock,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rooms", label: "Rooms", icon: DoorOpen },
  { href: "/sections", label: "Sections", icon: Users },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
  { href: "/faculty", label: "Faculty", icon: UserCheck },
  { href: "/timeslots", label: "Time Slots", icon: Clock },
  { href: "/generate", label: "Generate Timetable", icon: CalendarDays },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-sidebar text-sidebar-foreground flex flex-col z-40 shadow-xl">
      <div className="px-6 py-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight text-sidebar-foreground">
              Smart Timetable
            </p>
            <p className="text-xs text-sidebar-foreground/60 leading-tight">
              Generator
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-xs font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-3 mb-2">
          Navigation
        </p>
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? location === "/" : location.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-sidebar-primary/20 text-sidebar-primary border border-sidebar-primary/30"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
                  data-testid={`nav-${label.toLowerCase().replace(/ /g, "-")}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 py-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-foreground/40 text-center">
          Academic Timetable System
        </p>
      </div>
    </aside>
  );
}
