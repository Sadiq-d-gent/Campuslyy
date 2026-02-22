import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, FileText, Download, X, Trash2, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/BottomNav";
import PullToRefresh from "@/components/PullToRefresh";
import { CardSkeleton } from "@/components/PageSkeleton";

const BookmarksPage = () => {
  const [savedQuestions, setSavedQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailQuestion, setDetailQuestion] = useState<any>(null);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const loadSaved = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: savedItems } = await supabase
      .from("saved_items")
      .select("item_id")
      .eq("user_id", user.id)
      .eq("item_type", "past_question");

    if (savedItems && savedItems.length > 0) {
      const ids = savedItems.map((s: any) => s.item_id);
      const { data: questions } = await supabase
        .from("past_questions")
        .select("*")
        .in("id", ids)
        .order("created_at", { ascending: false });
      setSavedQuestions(questions || []);
    } else {
      setSavedQuestions([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadSaved(); }, [loadSaved]);

  const handleRefresh = async () => { await loadSaved(); };

  const removeSaved = async (questionId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("saved_items").delete().eq("user_id", user.id).eq("item_id", questionId).eq("item_type", "past_question");
    setSavedQuestions(prev => prev.filter(q => q.id !== questionId));
    toast({ title: "Removed from bookmarks" });
  };

  const filtered = savedQuestions.filter(q => {
    if (!search) return true;
    const s = search.toLowerCase();
    return q.course_code?.toLowerCase().includes(s) || q.title?.toLowerCase().includes(s) || q.department?.toLowerCase().includes(s);
  });

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <div className="w-full md:max-w-3xl md:mx-auto md:min-h-screen md:border-x md:border-border/60 md:shadow-[0_0_0_1px_hsl(var(--border)/0.2)]">
      <div className="gradient-primary pt-14 pb-6 px-6 rounded-b-[2rem]">
        <h1 className="text-2xl font-bold text-primary-foreground">Bookmarks</h1>
        <p className="text-primary-foreground/70 text-sm mt-1">Your saved past questions</p>
        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/50" />
          <input
            placeholder="Search bookmarks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-2xl bg-primary-foreground/15 text-primary-foreground placeholder:text-primary-foreground/40 border-0 outline-none text-sm backdrop-blur-sm"
          />
        </div>
      </div>

      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-5 mt-4 space-y-3">
          {loading ? (
            [1, 2, 3].map(i => <CardSkeleton key={i} />)
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Bookmark className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">{search ? "No matching bookmarks" : "No bookmarked questions yet"}</p>
              {!search && <p className="text-xs text-muted-foreground mt-1">Bookmark questions from the Past Questions page</p>}
            </div>
          ) : (
            filtered.map((q, i) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-card rounded-2xl p-4 shadow-card cursor-pointer"
                onClick={() => setDetailQuestion(q)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-lg bg-accent text-accent-foreground text-xs font-semibold">{q.course_code}</span>
                      <span className="text-xs text-muted-foreground">{q.year}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">{q.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{q.department} · {q.level} Level</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" aria-label="Remove bookmark" onClick={(e) => { e.stopPropagation(); removeSaved(q.id); }} className="w-9 h-9 rounded-xl flex items-center justify-center">
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <a aria-label="Download bookmarked question" href={q.file_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Download className="w-5 h-5 text-primary" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </PullToRefresh>

      {/* Question Detail Popup */}
      <AnimatePresence>
        {detailQuestion && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center px-6"
            onClick={() => setDetailQuestion(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-6 shadow-elevated w-full max-w-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground">Question Details</h3>
                <button type="button" aria-label="Close question details" onClick={() => setDetailQuestion(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">{detailQuestion.course_code}</p>
                    <p className="text-sm text-muted-foreground">{detailQuestion.title}</p>
                  </div>
                </div>
                <div className="bg-muted rounded-2xl p-4 space-y-2">
                  <DetailRow label="Department" value={detailQuestion.department} />
                  <DetailRow label="Level" value={`${detailQuestion.level} Level`} />
                  <DetailRow label="Year" value={String(detailQuestion.year)} />
                  <DetailRow label="Uploaded" value={new Date(detailQuestion.created_at).toLocaleDateString()} />
                </div>
                <a href={detailQuestion.file_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full h-12 rounded-2xl gradient-primary text-primary-foreground font-semibold text-sm">
                  <Download className="w-4 h-4" /> Download File
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>

      <BottomNav />
    </div>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between">
    <span className="text-xs text-muted-foreground">{label}</span>
    <span className="text-xs font-medium text-foreground">{value}</span>
  </div>
);

export default BookmarksPage;
