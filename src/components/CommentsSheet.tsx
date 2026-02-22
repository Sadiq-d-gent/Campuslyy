import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, User, CornerDownRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CommentsSheetProps {
  postId: string | null;
  onClose: () => void;
}

const CommentsSheet = ({ postId, onClose }: CommentsSheetProps) => {
  const [comments, setComments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadComments = useCallback(async () => {
    if (!postId) return;
    const { data } = await supabase
      .from("feed_post_comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    setComments(data || []);
    const userIds = [...new Set((data || []).map((c: any) => c.user_id))];
    if (userIds.length > 0) {
      const { data: pData } = await supabase.from("profiles").select("user_id, full_name, avatar_url").in("user_id", userIds);
      const map: Record<string, any> = {};
      (pData || []).forEach((p: any) => { map[p.user_id] = p; });
      setProfiles(map);
    }
  }, [postId]);

  useEffect(() => { loadComments(); }, [loadComments]);

  const submitComment = async () => {
    if (!text.trim() || !postId) return;
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("feed_post_comments").insert({
        post_id: postId,
        user_id: user.id,
        content: text.trim(),
        parent_comment_id: replyTo,
      });
      if (error) throw error;
      setText("");
      setReplyTo(null);
      loadComments();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const topLevel = comments.filter(c => !c.parent_comment_id);
  const replies = (parentId: string) => comments.filter(c => c.parent_comment_id === parentId);

  const timeAgo = (date: string) => {
    const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h`;
    return `${Math.floor(mins / 1440)}d`;
  };

  const renderComment = (c: any, isReply = false) => {
    const p = profiles[c.user_id];
    return (
      <div key={c.id} className={`flex gap-2.5 ${isReply ? "ml-10" : ""}`}>
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center overflow-hidden shrink-0">
          {p?.avatar_url ? <img src={p.avatar_url} alt="" className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-accent-foreground" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">{p?.full_name || "Student"}</span>
            <span className="text-xs text-muted-foreground">{timeAgo(c.created_at)}</span>
          </div>
          <p className="text-sm text-foreground mt-0.5">{c.content}</p>
          {!isReply && (
            <button onClick={() => setReplyTo(c.id)} className="text-xs text-primary font-medium mt-1 flex items-center gap-1">
              <CornerDownRight className="w-3 h-3" /> Reply
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {postId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end" onClick={onClose}>
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-card w-full rounded-t-3xl max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <h2 className="text-base font-bold text-foreground">Comments ({comments.length})</h2>
              <button type="button" aria-label="Close comments" onClick={onClose}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {comments.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">No comments yet. Be the first!</p>
              )}
              {topLevel.map(c => (
                <div key={c.id} className="space-y-3">
                  {renderComment(c)}
                  {replies(c.id).map(r => renderComment(r, true))}
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-border shrink-0">
              {replyTo && (
                <div className="flex items-center gap-2 mb-2 px-2">
                  <span className="text-xs text-muted-foreground">Replying</span>
                  <button onClick={() => setReplyTo(null)} className="text-xs text-primary font-medium">Cancel</button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitComment()}
                  placeholder="Add a comment..."
                  className="flex-1 h-10 px-4 rounded-full bg-muted border-0 text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                <button type="button" aria-label="Send comment" onClick={submitComment} disabled={loading || !text.trim()}
                  className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center disabled:opacity-50">
                  <Send className="w-4 h-4 text-primary-foreground" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommentsSheet;
