import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, FileText, MessageCircle, Calculator, ChevronRight, AlertTriangle, Sparkles, Bell, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import PullToRefresh from "@/components/PullToRefresh";
import { HomeSkeleton } from "@/components/PageSkeleton";
import MainLayout from "@/components/MainLayout";

const quickActions = [
  { icon: FileText, label: "Past Questions", path: "/questions", gradientClass: "gradient-primary" },
  { icon: MessageCircle, label: "Student Feed", path: "/feed", gradientClass: "gradient-warm" },
  { icon: Calculator, label: "CGPA Calc", path: "/cgpa", gradientClass: "gradient-soft" },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [recentQuestions, setRecentQuestions] = useState<any[]>([]);
  const [showAiPopup, setShowAiPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
    setProfile(p);

    const { data: q } = await supabase.from("past_questions").select("*").order("created_at", { ascending: false }).limit(5);
    setRecentQuestions(q || []);

    const { count } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    setUnreadCount(count || 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const examDate = new Date();
  examDate.setDate(examDate.getDate() + 14);
  const daysLeft = Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysLeft < 10;

  const headerLeftContent = (
    <button
      type="button"
      aria-label="Open notifications"
      onClick={() => navigate("/notifications")}
      className="relative w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center shrink-0"
    >
      <Bell className="w-5 h-5 text-primary-foreground" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  );

  const headerRightContent = (
    <button
      type="button"
      aria-label="Open AI assistant preview"
      onClick={() => setShowAiPopup(true)}
      className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center active:scale-90 transition-transform shrink-0"
    >
      <Sparkles className="w-5 h-5 text-primary-foreground" />
    </button>
  );

  const profileSection = (
    <div className="mt-2 flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center overflow-hidden shrink-0">
        {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-primary-foreground" />}
      </div>
      <p className="text-sm text-primary-foreground/85 truncate">Welcome back, {profile?.full_name || "Student"}</p>
    </div>
  );

  return (
    <MainLayout
      title="Home"
      subtitle="Quick access to your campus tools"
      leftContent={headerLeftContent}
      rightContent={headerRightContent}
      profileSection={profileSection}
    >
      <PullToRefresh onRefresh={load}>
        <div className="-mt-4 space-y-8">
          {loading ? (
            <HomeSkeleton />
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`rounded-2xl p-6 shadow-card ${isUrgent ? "bg-destructive/10 border border-destructive/20" : "bg-card"}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isUrgent ? <AlertTriangle className="w-8 h-8 text-destructive" /> : <Clock className="w-8 h-8 text-primary" />}
                    <div>
                      <p className="text-sm text-muted-foreground">Exam Countdown</p>
                      <p className={`text-2xl font-bold ${isUrgent ? "text-destructive" : "text-foreground"}`}>{daysLeft} days left</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-foreground">Quick Access</h2>
                <div className="grid grid-cols-3 gap-6">
                  {quickActions.map((action, i) => {
                    const Icon = action.icon;
                    return (
                      <motion.button
                        key={action.path}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.05 }}
                        onClick={() => navigate(action.path)}
                        className="bg-card rounded-2xl p-6 shadow-card flex flex-col items-center gap-3 active:scale-95 transition-transform"
                      >
                        <div className={`w-12 h-12 rounded-xl ${action.gradientClass} flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <span className="text-xs font-medium text-foreground text-center">{action.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">Recent Questions</h2>
                  <button onClick={() => navigate("/questions")} className="text-sm text-primary font-medium flex items-center gap-0.5">
                    See all <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {recentQuestions.length === 0 ? (
                  <div className="bg-card rounded-2xl p-6 shadow-card text-center">
                    <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No past questions yet. Be the first to upload!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentQuestions.map((q) => (
                      <div key={q.id} className="bg-card rounded-2xl p-6 shadow-card flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-accent-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">{q.course_code} - {q.title}</p>
                          <p className="text-xs text-muted-foreground">{q.department} - {q.year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </PullToRefresh>

      <AnimatePresence>
        {showAiPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center px-8"
            onClick={() => setShowAiPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-3xl p-8 shadow-elevated text-center max-w-sm w-full"
            >
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">AI Assistant</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Your AI assistant is coming soon. Stay tuned</p>
              <button onClick={() => setShowAiPopup(false)} className="mt-6 text-sm font-medium text-primary">
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

export default HomePage;
