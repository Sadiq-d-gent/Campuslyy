import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Upload, FileText, Download, X, Plus, Bookmark, BookmarkCheck, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import PullToRefresh from "@/components/PullToRefresh";
import { CardSkeleton } from "@/components/PageSkeleton";
import MainLayout from "@/components/MainLayout";

const QuestionsPage = () => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [detailQuestion, setDetailQuestion] = useState<any>(null);
  const { toast } = useToast();

  const [courseCode, setCourseCode] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const [session, setSession] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const loadQuestions = useCallback(async () => {
    let query = supabase.from("past_questions").select("*").order("created_at", { ascending: false });
    if (search) {
      query = query.or(`course_code.ilike.%${search}%,title.ilike.%${search}%`);
    }
    const { data } = await query;
    setQuestions(data || []);
    setPageLoading(false);
  }, [search]);

  const loadSaved = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("saved_items").select("item_id").eq("user_id", user.id).eq("item_type", "past_question");
    setSavedIds(new Set((data || []).map((s: any) => s.item_id)));
  }, []);

  useEffect(() => {
    loadQuestions();
    loadSaved();
  }, [search, loadQuestions, loadSaved]);

  const handleRefresh = async () => {
    await loadQuestions();
    await loadSaved();
  };

  const toggleBookmark = async (questionId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    if (savedIds.has(questionId)) {
      await supabase.from("saved_items").delete().eq("user_id", user.id).eq("item_id", questionId).eq("item_type", "past_question");
      savedIds.delete(questionId);
    } else {
      await supabase.from("saved_items").insert({ user_id: user.id, item_id: questionId, item_type: "past_question" });
      savedIds.add(questionId);
    }

    setSavedIds(new Set(savedIds));
  };

  const handleAutoScan = async () => {
    if (files.length === 0) return;
    setScanning(true);
    try {
      const fileName = files[0].name;
      const { data, error } = await supabase.functions.invoke("auto-scan-question", { body: { fileName } });
      if (error) throw error;
      if (data.course_code) setCourseCode(data.course_code);
      if (data.course_title) setTitle(data.course_title);
      if (data.department) setDepartment(data.department);
      if (data.session) setSession(data.session);
      toast({ title: "Auto-scan complete!" });
    } catch (e: any) {
      toast({ title: "Scan failed", description: e.message, variant: "destructive" });
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(e.target.files || []));
  };

  const handleUpload = async () => {
    if (files.length === 0 || !courseCode || !title || !department || !level || !session) {
      toast({ title: "Fill all fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const uploadedUrls: string[] = [];
      for (const file of files) {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("past-questions").upload(path, file);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from("past-questions").getPublicUrl(path);
        uploadedUrls.push(urlData.publicUrl);
      }

      const yearMatch = session.match(/(\d{4})/);
      const year = yearMatch ? parseInt(yearMatch[1]) : new Date().getFullYear();
      const { error } = await supabase.from("past_questions").insert({
        user_id: user.id,
        file_url: uploadedUrls[0],
        course_code: courseCode.toUpperCase(),
        title,
        department,
        level,
        year,
      });
      if (error) throw error;

      toast({ title: "Uploaded successfully!" });
      setShowUpload(false);
      setCourseCode("");
      setTitle("");
      setDepartment("");
      setLevel("");
      setSession("");
      setFiles([]);
      loadQuestions();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout
      title="Past Questions"
      subtitle="Find and share exam questions"
      headerChildren={
        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/50" />
          <input
            placeholder="Search by course code or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-2xl bg-primary-foreground/15 text-primary-foreground placeholder:text-primary-foreground/40 border-0 outline-none text-sm backdrop-blur-sm"
          />
        </div>
      }
    >
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-5 mt-4 space-y-8">
          {pageLoading ? (
            [1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)
          ) : questions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No past questions found</p>
            </div>
          ) : (
            questions.map((q, i) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-card rounded-2xl p-6 shadow-card cursor-pointer"
                onClick={() => setDetailQuestion(q)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-lg bg-accent text-accent-foreground text-xs font-semibold">{q.course_code}</span>
                      <span className="text-xs text-muted-foreground">{q.year}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">{q.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{q.department} - {q.level} Level</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={savedIds.has(q.id) ? "Remove bookmark" : "Save question"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(q.id);
                      }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                    >
                      {savedIds.has(q.id) ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5 text-muted-foreground" />}
                    </button>
                    <a
                      aria-label="Download question file"
                      href={q.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"
                    >
                      <Download className="w-5 h-5 text-primary" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </PullToRefresh>

      <AnimatePresence>
        {detailQuestion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center px-6"
            onClick={() => setDetailQuestion(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-3xl p-6 shadow-elevated w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground">Question Details</h3>
                <button type="button" aria-label="Close question details" onClick={() => setDetailQuestion(null)}>
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">{detailQuestion.course_code}</p>
                    <p className="text-sm text-muted-foreground">{detailQuestion.title}</p>
                  </div>
                </div>
                <div className="bg-muted rounded-2xl p-6 space-y-3">
                  <DetailRow label="Department" value={detailQuestion.department} />
                  <DetailRow label="Level" value={`${detailQuestion.level} Level`} />
                  <DetailRow label="Year" value={String(detailQuestion.year)} />
                  <DetailRow label="Uploaded" value={new Date(detailQuestion.created_at).toLocaleDateString()} />
                </div>
                <a
                  href={detailQuestion.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full h-12 rounded-2xl gradient-primary text-primary-foreground font-semibold text-sm"
                >
                  <Download className="w-4 h-4" />
                  Download File
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label="Upload question"
        onClick={() => setShowUpload(true)}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-2xl gradient-primary shadow-elevated flex items-center justify-center z-30 active:scale-90 transition-transform"
      >
        <Plus className="w-6 h-6 text-primary-foreground" />
      </button>

      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end"
            onClick={() => setShowUpload(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card w-full rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-foreground">Upload Question</h2>
                <button type="button" aria-label="Close upload form" onClick={() => setShowUpload(false)}>
                  <X className="w-6 h-6 text-muted-foreground" />
                </button>
              </div>
              <div className="flex flex-col gap-6">
                <label className="flex flex-col items-center gap-2 p-6 rounded-2xl border-2 border-dashed border-border cursor-pointer">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{files.length > 0 ? `${files.length} file(s) selected` : "Tap to select PDF or images"}</span>
                  {files.length > 0 && <span className="text-xs text-muted-foreground truncate max-w-full">{files.map((f) => f.name).join(", ")}</span>}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" multiple className="hidden" onChange={handleFileChange} />
                </label>

                {files.length > 0 && (
                  <Button onClick={handleAutoScan} disabled={scanning} variant="outline" className="h-11 rounded-2xl border-primary/30 text-primary font-medium">
                    {scanning ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Scanning...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-1.5" /> Auto-Scan Details
                      </>
                    )}
                  </Button>
                )}

                <Input placeholder="Course Code (e.g. CSC101)" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className="h-12 rounded-2xl bg-muted border-0" />
                <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-12 rounded-2xl bg-muted border-0" />
                <Input placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="h-12 rounded-2xl bg-muted border-0" />

                <div className="grid grid-cols-2 gap-6">
                  <Select value={level} onValueChange={setLevel}>
                    <SelectTrigger className="h-12 rounded-2xl bg-muted border-0">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent>{["100", "200", "300", "400", "500", "600"].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input placeholder="Session (e.g. 2023/2024)" value={session} onChange={(e) => setSession(e.target.value)} className="h-12 rounded-2xl bg-muted border-0" />
                </div>

                <Button onClick={handleUpload} disabled={loading} className="h-14 rounded-2xl gradient-primary text-primary-foreground font-semibold">
                  {loading ? "Uploading..." : "Upload Question"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-3">
    <span className="text-xs text-muted-foreground">{label}</span>
    <span className="text-xs font-medium text-foreground text-right">{value}</span>
  </div>
);

export default QuestionsPage;
