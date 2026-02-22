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
    <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-border/70 bg-card/60 backdrop-blur-sm">
      <div className="w-full p-4 flex flex-col gap-4">
        <div className="h-14 px-3 flex items-center gap-3 rounded-xl gradient-primary">
          <div className="w-8 h-8 rounded-lg bg-primary-foreground/20 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold text-primary-foreground">Campusly</span>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Desktop Navigation">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                aria-label={tab.label}
                className={({ isActive }) =>
                  cn(
                    "h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors",
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )
                }
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default DesktopSidebar;
