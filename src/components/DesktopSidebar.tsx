import { Home, FileText, MessageCircle, Calculator, User, GraduationCap } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const tabs = [
  { icon: Home, label: "Home", path: "/home" },
  { icon: FileText, label: "Questions", path: "/questions" },
  { icon: MessageCircle, label: "Feed", path: "/feed" },
  { icon: Calculator, label: "CGPA", path: "/cgpa" },
  { icon: User, label: "Profile", path: "/profile" },
];

const DesktopSidebar = () => {
  return (
    <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-border/70 bg-card/70 backdrop-blur-sm">
      <div className="w-full px-4 py-6 flex flex-col">
        <div className="h-14 px-3 rounded-xl gradient-primary flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-foreground/20 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold text-primary-foreground">Campusly</span>
        </div>

        <nav className="mt-6 flex flex-col space-y-2" aria-label="Desktop Navigation">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                aria-label={tab.label}
                className={({ isActive }) =>
                  cn(
                    "h-11 px-3 rounded-lg border-l-2 flex items-center gap-3 text-sm font-medium transition-colors",
                    isActive
                      ? "border-primary bg-accent/55 text-accent-foreground"
                      : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default DesktopSidebar;
