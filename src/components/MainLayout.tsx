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
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full md:max-w-[1280px]">
        <DesktopSidebar />

        <div className="flex-1 min-w-0">
          <div className="w-full md:max-w-3xl md:mx-auto md:min-h-screen md:border-x md:border-border/60 md:shadow-[0_0_0_1px_hsl(var(--border)/0.2)]">
            <CollapsibleHeader
              title={title}
              subtitle={subtitle}
              leftContent={leftContent}
              rightContent={rightContent}
              profileSection={profileSection}
            >
              {headerChildren}
            </CollapsibleHeader>

            <main className={cn("w-full max-w-3xl mx-auto px-4 md:px-8 pb-24 md:pb-8", contentClassName)}>{children}</main>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default MainLayout;

