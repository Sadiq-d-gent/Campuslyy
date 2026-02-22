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
      <div
        className={`gradient-primary md:[background:linear-gradient(135deg,hsl(var(--primary)/0.9),hsl(var(--secondary)/0.72))] px-4 sm:px-6 rounded-b-[2rem] md:rounded-xl relative transition-all duration-300 ${
          scrolled ? "pt-10 pb-4 md:py-4" : "pt-14 pb-6 md:py-6"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {leftContent}
            <div className="min-w-0">
              {profileSection && !scrolled && profileSection}
              <motion.h1
                className={`font-bold text-primary-foreground transition-all duration-300 ${
                  scrolled ? "text-lg md:text-base" : "text-2xl md:text-xl"
                }`}
                layout
              >
                {title}
              </motion.h1>
              {subtitle && !scrolled && <p className="text-primary-foreground/75 text-sm mt-1">{subtitle}</p>}
            </div>
          </div>
          {rightContent}
        </div>

        {children && !scrolled && <div className="mt-4">{children}</div>}
      </div>

      {scrolled && (
        <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none md:hidden">
          <div className="gradient-primary px-4 sm:px-6 py-3 shadow-elevated flex items-center justify-between gap-3 pointer-events-auto">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {leftContent}
              <h2 className="text-base font-bold text-primary-foreground truncate">{title}</h2>
            </div>
            {rightContent}
          </div>
        </div>
      )}
    </>
  );
};

export default CollapsibleHeader;
