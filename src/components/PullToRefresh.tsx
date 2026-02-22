import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

const MAX_PULL = 90;
const TRIGGER_PULL = 56;
const HOLD_PULL = 44;

const PullToRefresh = ({ onRefresh, children }: PullToRefreshProps) => {
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const isPulling = useRef(false);
  const startY = useRef(0);
  const pullDistanceRef = useRef(0);

  const atTop = () =>
    window.scrollY <= 0 ||
    document.documentElement.scrollTop <= 0 ||
    document.body.scrollTop <= 0;

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (refreshing || e.touches.length !== 1 || !atTop()) return;
      startY.current = e.touches[0].clientY;
      isPulling.current = true;
      pullDistanceRef.current = 0;
      setPullDistance(0);
    },
    [refreshing],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isPulling.current || refreshing) return;

      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) {
        pullDistanceRef.current = 0;
        setPullDistance(0);
        return;
      }

      const next = Math.min(delta * 0.45, MAX_PULL);
      pullDistanceRef.current = next;
      setPullDistance(next);

      // Block native bounce only while an intentional pull gesture is active.
      e.preventDefault();
    },
    [refreshing],
  );

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    isPulling.current = false;

    const shouldRefresh = pullDistanceRef.current >= TRIGGER_PULL && !refreshing;
    if (shouldRefresh) {
      setRefreshing(true);
      setPullDistance(HOLD_PULL);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }

    pullDistanceRef.current = 0;
    setPullDistance(0);
  }, [onRefresh, refreshing]);

  return (
    <div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      {(pullDistance > 0 || refreshing) && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-40 pointer-events-none flex justify-center pt-2"
          animate={{ opacity: refreshing || pullDistance > 0 ? 1 : 0 }}
        >
          <div className="h-9 flex items-center justify-center">
            <Loader2
              className={`w-5 h-5 text-primary ${refreshing ? "animate-spin" : ""}`}
              style={{ opacity: Math.min(pullDistance / TRIGGER_PULL, 1) }}
            />
          </div>
        </motion.div>
      )}

      <motion.div
        animate={{ y: refreshing ? HOLD_PULL : pullDistance }}
        transition={{ type: "spring", damping: 24, stiffness: 260, mass: 0.4 }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default PullToRefresh;
