import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface CollapsibleHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  rightContent?: React.ReactNode;
  leftContent?: React.ReactNode;
  profileSection?: React.ReactNode;
}

const CollapsibleHeader = ({ title, subtitle, children, rightContent, leftContent, profileSection }: CollapsibleHeaderProps) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className={`gradient-primary px-4 sm:px-6 rounded-b-[2rem] md:rounded-b-2xl relative transition-all duration-300 ${scrolled ? "pt-10 pb-4" : "pt-14 pb-6"}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {leftContent}
            <div className="min-w-0">
              {profileSection && !scrolled && profileSection}
              <motion.h1
                className={`font-bold text-primary-foreground transition-all duration-300 ${scrolled ? "text-lg" : "text-2xl"}`}
                layout
              >
                {title}
              </motion.h1>
              {subtitle && !scrolled && <p className="text-primary-foreground/70 text-sm mt-1">{subtitle}</p>}
            </div>
          </div>
          {rightContent}
        </div>

        {children && !scrolled && <div className="mt-4">{children}</div>}
      </div>

      {scrolled && (
        <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
          <div className="w-full md:max-w-3xl md:mx-auto md:border-x md:border-border/60">
            <div className="gradient-primary px-4 sm:px-6 py-3 shadow-elevated flex items-center justify-between gap-3 pointer-events-auto md:rounded-b-2xl">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {leftContent}
                <h2 className="text-base font-bold text-primary-foreground truncate">{title}</h2>
              </div>
              {rightContent}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CollapsibleHeader;
