import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Flag, Trash2, Plus, X, EyeOff, Send, User, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import PullToRefresh from "@/components/PullToRefresh";
import { FeedSkeleton } from "@/components/PageSkeleton";
import PublicProfilePopup from "@/components/PublicProfilePopup";
import CommentsSheet from "@/components/CommentsSheet";
import MainLayout from "@/components/MainLayout";

const FeedPage = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(() => localStorage.getItem("campusly_anon_toggle") === "true");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [likes, setLikes] = useState<Set<string>>(new Set());
  const [focusedPost, setFocusedPost] = useState<any>(null);
  const [profilePopup, setProfilePopup] = useState<any>(null);
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const { toast } = useToast();
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAnonToggle = (val: boolean) => {
    setIsAnonymous(val);
    localStorage.setItem("campusly_anon_toggle", val ? "true" : "false");
  };

  const loadPosts = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: postsData } = await supabase.from("feed_posts").select("*, feed_post_likes(count)").order("created_at", { ascending: false });
    setPosts(postsData || []);

    const userIds = [...new Set((postsData || []).filter((p: any) => !p.is_anonymous).map((p: any) => p.user_id))];
    if (userIds.length > 0) {
      const { data: profilesData } = await supabase.from("profiles").select("user_id, full_name, avatar_url, department, level, school").in("user_id", userIds);
      const map: Record<string, any> = {};
      (profilesData || []).forEach((p: any) => {
        map[p.user_id] = p;
      });
      setProfiles(map);
    }

    const { data: myLikes } = await supabase.from("feed_post_likes").select("post_id").eq("user_id", user.id);
    setLikes(new Set((myLikes || []).map((l: any) => l.post_id)));

    const postIds = (postsData || []).map((p: any) => p.id);
    if (postIds.length > 0) {
      const { data: cc } = await supabase.from("feed_post_comments").select("post_id").in("post_id", postIds);
      const counts: Record<string, number> = {};
      (cc || []).forEach((c: any) => {
        counts[c.post_id] = (counts[c.post_id] || 0) + 1;
      });
      setCommentCounts(counts);
    }

    setPageLoading(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const createPost = async () => {
    if (!content.trim()) return;
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("feed_posts").insert({ user_id: user.id, content: content.trim(), is_anonymous: isAnonymous });
      if (error) throw error;

      setContent("");
      setShowCreate(false);
      loadPosts();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async (postId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    if (likes.has(postId)) {
      await supabase.from("feed_post_likes").delete().eq("user_id", user.id).eq("post_id", postId);
      likes.delete(postId);
    } else {
      await supabase.from("feed_post_likes").insert({ user_id: user.id, post_id: postId });
      likes.add(postId);
    }

    setLikes(new Set(likes));
    loadPosts();
  };

  const deletePost = async (postId: string) => {
    await supabase.from("feed_posts").delete().eq("id", postId);
    loadPosts();
  };

  const reportPost = async (postId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("feed_post_reports").insert({ user_id: user.id, post_id: postId, reason: "Reported by user" });
    toast({ title: "Post reported" });
  };

  const timeAgo = (date: string) => {
    const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h`;
    return `${Math.floor(mins / 1440)}d`;
  };

  const handleTouchStart = useCallback((post: any) => {
    longPressTimer.current = setTimeout(() => setFocusedPost(post), 500);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handleProfileTap = (post: any) => {
    if (post.is_anonymous) return;
    const p = profiles[post.user_id];
    if (p) setProfilePopup(p);
  };

  const renderPostCard = (post: any) => {
    const profile = profiles[post.user_id];
    return (
      <div className="bg-card rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-3 mb-3">
          <button
            type="button"
            aria-label={post.is_anonymous ? "Anonymous profile" : "Open author profile"}
            onClick={(e) => {
              e.stopPropagation();
              handleProfileTap(post);
            }}
            className="w-8 h-8 rounded-full bg-accent flex items-center justify-center overflow-hidden"
          >
            {post.is_anonymous ? (
              <EyeOff className="w-4 h-4 text-accent-foreground" />
            ) : profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-accent-foreground" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{post.is_anonymous ? "Student" : profile?.full_name || "Student"}</p>
            <p className="text-xs text-muted-foreground truncate">
              {post.is_anonymous
                ? timeAgo(post.created_at)
                : `${profile?.department || ""} - ${profile?.level ? `${profile.level}L` : ""} - ${timeAgo(post.created_at)}`}
            </p>
          </div>
        </div>

        <p className="text-sm text-foreground leading-relaxed mb-4">{post.content}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleLike(post.id);
              }}
              className="flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <Heart className={`w-4 h-4 ${likes.has(post.id) ? "fill-destructive text-destructive" : ""}`} />
              <span>{post.feed_post_likes?.[0]?.count || 0}</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCommentsPostId(post.id);
              }}
              className="flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{commentCounts[post.id] || 0}</span>
            </button>
            {post.user_id !== userId && (
              <button
                type="button"
                aria-label="Report post"
                onClick={(e) => {
                  e.stopPropagation();
                  reportPost(post.id);
                }}
                className="text-muted-foreground"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>

          {post.user_id === userId && (
            <button
              type="button"
              aria-label="Delete post"
              onClick={(e) => {
                e.stopPropagation();
                deletePost(post.id);
              }}
              className="text-muted-foreground"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <MainLayout title="Student Feed" subtitle="Share thoughts with your campus">
      <PullToRefresh onRefresh={loadPosts}>
        <div className="mt-4 space-y-8">
          {pageLoading
            ? [1, 2, 3].map((i) => <FeedSkeleton key={i} />)
            : posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onTouchStart={() => handleTouchStart(post)}
                  onTouchEnd={handleTouchEnd}
                  onMouseDown={() => handleTouchStart(post)}
                  onMouseUp={handleTouchEnd}
                  onMouseLeave={handleTouchEnd}
                  className="select-none"
                >
                  {renderPostCard(post)}
                </motion.div>
              ))}
        </div>
      </PullToRefresh>

      <AnimatePresence>
        {focusedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/60 backdrop-blur-md z-50 flex items-center justify-center px-6"
            onClick={() => setFocusedPost(null)}
            onTouchEnd={() => setFocusedPost(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              {renderPostCard(focusedPost)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PublicProfilePopup open={!!profilePopup} onClose={() => setProfilePopup(null)} profile={profilePopup} />

      <CommentsSheet
        postId={commentsPostId}
        onClose={() => {
          setCommentsPostId(null);
          loadPosts();
        }}
      />

      <button
        type="button"
        aria-label="Create post"
        onClick={() => setShowCreate(true)}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-2xl gradient-primary shadow-elevated flex items-center justify-center z-30 active:scale-90 transition-transform"
      >
        <Plus className="w-6 h-6 text-primary-foreground" />
      </button>

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end"
            onClick={() => setShowCreate(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card w-full rounded-t-3xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-foreground">New Post</h2>
                <button type="button" aria-label="Close create post" onClick={() => setShowCreate(false)}>
                  <X className="w-6 h-6 text-muted-foreground" />
                </button>
              </div>
              <Textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px] rounded-2xl bg-muted border-0 text-base resize-none"
              />
              <div className="flex items-center justify-between mt-6">
                <div className="flex items-center gap-2">
                  <Switch checked={isAnonymous} onCheckedChange={handleAnonToggle} />
                  <span className="text-sm text-muted-foreground">Post anonymously</span>
                </div>
                <Button onClick={createPost} disabled={loading || !content.trim()} className="rounded-2xl gradient-primary text-primary-foreground">
                  <Send className="w-4 h-4 mr-1" />
                  {loading ? "..." : "Post"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

export default FeedPage;
