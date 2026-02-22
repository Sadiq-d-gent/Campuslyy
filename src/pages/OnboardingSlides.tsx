import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Clock, Compass, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OnboardingSlidesProps {
  onFinish: () => void;
}

const slides = [
  {
    icon: Search,
    title: "Find Past Questions Instantly",
    subtitle: "Access thousands of past exam questions to boost your preparation and ace your exams.",
    gradientClass: "gradient-primary",
  },
  {
    icon: Clock,
    title: "Stay Ready for Exams",
    subtitle: "Track exam countdowns, calculate your CGPA, and get the study support you need.",
    gradientClass: "gradient-warm",
  },
  {
    icon: Compass,
    title: "Your Campus Survival Companion",
    subtitle: "Everything you need to navigate campus life - all in one beautiful app.",
    gradientClass: "gradient-soft",
  },
];

const OnboardingSlides = ({ onFinish }: OnboardingSlidesProps) => {
  const [current, setCurrent] = useState(0);

  const next = () => {
    if (current < slides.length - 1) setCurrent(current + 1);
    else onFinish();
  };

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <div className="fixed inset-0 bg-background flex flex-col">
      {current < slides.length - 1 && (
        <button
          onClick={onFinish}
          className="absolute top-12 right-6 text-sm font-medium text-muted-foreground z-10"
        >
          Skip
        </button>
      )}

      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="flex flex-col items-center text-center"
          >
            <div className={`w-28 h-28 rounded-3xl ${slide.gradientClass} flex items-center justify-center mb-8 shadow-elevated`}>
              <Icon className="w-14 h-14 text-primary-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3 leading-tight">{slide.title}</h2>
            <p className="text-muted-foreground text-base max-w-xs leading-relaxed">{slide.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="px-8 pb-12 flex flex-col items-center gap-6">
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current ? "w-8 bg-primary" : "w-2 bg-muted"
              }`}
            />
          ))}
        </div>

        <Button
          onClick={next}
          className="w-full h-14 rounded-2xl gradient-primary text-primary-foreground text-base font-semibold"
          size="lg"
        >
          {current === slides.length - 1 ? "Get Started" : "Next"}
          <ChevronRight className="w-5 h-5 ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default OnboardingSlides;
