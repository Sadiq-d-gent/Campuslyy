import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ThemeProvider } from "@/components/ThemeProvider";
import SplashScreen from "./pages/SplashScreen";
import OnboardingSlides from "./pages/OnboardingSlides";
import Auth from "./pages/Auth";
import ProfileSetup from "./pages/ProfileSetup";
import HomePage from "./pages/HomePage";
import QuestionsPage from "./pages/QuestionsPage";
import FeedPage from "./pages/FeedPage";
import CGPAPage from "./pages/CGPAPage";
import ProfilePage from "./pages/ProfilePage";
import BookmarksPage from "./pages/BookmarksPage";
import NotificationsPage from "./pages/NotificationsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

type AppState = "splash" | "onboarding" | "auth" | "profile-setup" | "app";

const DEV_MOCK_USER = {
  id: "dev-mock-user",
  email: "dev@campusly.local",
};

const isDevelopment =
  (typeof process !== "undefined" && process.env?.NODE_ENV === "development") ||
  import.meta.env.DEV;

const AppContent = () => {
  const [appState, setAppState] = useState<AppState>("splash");
  const [userId, setUserId] = useState<string | null>(null);

  const getSessionOrMockUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      return session.user;
    }

    if (isDevelopment) {
      return DEV_MOCK_USER;
    }

    return null;
  };

  useEffect(() => {
    // Development-only auth bypass for dashboard access.
    if (isDevelopment) {
      setUserId(DEV_MOCK_USER.id);
      setAppState("app");
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("user_id", session.user.id)
          .single();

        if (profile && !profile.onboarding_completed) {
          setAppState("profile-setup");
        } else {
          setAppState("app");
        }
      } else {
        setUserId(null);
        if (appState !== "splash" && appState !== "onboarding") {
          setAppState("auth");
        }
      }
    });

    supabase.auth.getSession();

    return () => subscription.unsubscribe();
  }, []);

  const handleSplashFinish = () => {
    if (isDevelopment) {
      setUserId(DEV_MOCK_USER.id);
      setAppState("app");
      return;
    }

    const seen = localStorage.getItem("campusly_onboarded");
    if (seen) {
      getSessionOrMockUser().then((user) => {
        if (user) {
          setUserId(user.id);
        } else {
          setAppState("auth");
        }
      });
    } else {
      setAppState("onboarding");
    }
  };

  const handleOnboardingFinish = () => {
    localStorage.setItem("campusly_onboarded", "true");

    if (isDevelopment) {
      setUserId(DEV_MOCK_USER.id);
      setAppState("app");
      return;
    }

    setAppState("auth");
  };

  const handleProfileComplete = () => {
    setAppState("app");
  };

  if (appState === "splash") {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (appState === "onboarding") {
    return <OnboardingSlides onFinish={handleOnboardingFinish} />;
  }

  if (appState === "auth") {
    return <Auth />;
  }

  if (appState === "profile-setup" && userId) {
    return <ProfileSetup userId={userId} onComplete={handleProfileComplete} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/questions" element={<QuestionsPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/cgpa" element={<CGPAPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppContent />
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
