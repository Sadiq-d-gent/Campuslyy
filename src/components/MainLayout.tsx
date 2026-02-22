import CollapsibleHeader from "@/components/CollapsibleHeader";
import BottomNav from "@/components/BottomNav";
import DesktopSidebar from "@/components/DesktopSidebar";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  profileSection?: React.ReactNode;
  headerChildren?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
}

const MainLayout = ({
  title,
  subtitle,
  leftContent,
  rightContent,
  profileSection,
  headerChildren,
  children,
  contentClassName,
}: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-background md:bg-slate-950/15 dark:md:bg-slate-950/35">
      <div className="min-h-screen md:flex">
        <DesktopSidebar />

        <div className="flex-1 min-w-0 md:px-8 md:py-8">
          <div className="w-full md:max-w-5xl md:mx-auto md:bg-card/95 md:rounded-xl md:shadow-elevated md:border md:border-border/70 md:overflow-hidden">
            <CollapsibleHeader
              title={title}
              subtitle={subtitle}
              leftContent={leftContent}
              rightContent={rightContent}
              profileSection={profileSection}
            >
              {headerChildren}
            </CollapsibleHeader>

            <main className={cn("w-full pb-24 md:pb-8", contentClassName)}>{children}</main>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default MainLayout;
