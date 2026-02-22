import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, FileText, BookOpen, User, Edit3, X, Moon, Sun, Bell, Camera, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/ThemeProvider";
import BottomNav from "@/components/BottomNav";
import PullToRefresh from "@/components/PullToRefresh";
import { ProfileSkeleton } from "@/components/PageSkeleton";
import ProfileCard from "@/components/ProfileCard";

const departments = [
  "Computer Science", "Software Engineering", "Information Technology",
  "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Medicine", "Pharmacy", "Nursing", "Law", "Economics",
  "Business Administration", "Accounting", "Mass Communication",
  "English", "History", "Mathematics", "Physics", "Chemistry", "Biology",
];
const levels = ["100", "200", "300", "400", "500", "600"];

const ProfilePage = () => {
  const [profile, setProfile] = useState<any>(null);
  const [uploadCount, setUploadCount] = useState(0);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<any[]>([]);
  const [showEdit, setShowEdit] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDept, setEditDept] = useState("");
  const [editLevel, setEditLevel] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notifyUploads, setNotifyUploads] = useState(() => localStorage.getItem("campusly_notify") === "true");
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
    setProfile(p);
    const { count } = await supabase.from("past_questions").select("*", { count: "exact", head: true }).eq("user_id", user.id);
    setUploadCount(count || 0);

    const { data: savedItems } = await supabase
      .from("saved_items")
      .select("item_id")
      .eq("user_id", user.id)
      .eq("item_type", "past_question")
      .limit(8);

    if (savedItems && savedItems.length > 0) {
      const ids = savedItems.map((item: any) => item.item_id);
      const { data: questions } = await supabase
        .from("past_questions")
        .select("id, course_code, title, department, level, year")
        .in("id", ids)
        .order("created_at", { ascending: false });
      setBookmarkedQuestions(questions || []);
    } else {
      setBookmarkedQuestions([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("campusly_theme");
    localStorage.removeItem("campusly_notify");
    localStorage.removeItem("campusly_anon_toggle");
    window.location.href = "/";
  };

  const openEdit = () => {
    setEditName(profile?.full_name || "");
    setEditDept(profile?.department || "");
    setEditLevel(profile?.level || "");
    setShowEdit(true);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from("profiles").update({
        full_name: editName, department: editDept, level: editLevel,
      }).eq("user_id", user.id);
      if (error) throw error;
      setProfile((p: any) => ({ ...p, full_name: editName, department: editDept, level: editLevel }));
      setShowEdit(false);
      toast({ title: "Profile updated!" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const ext = file.name.split(".").pop();
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      await supabase.storage.from("past-questions").upload(path, file, { upsert: true });
      const { data: urlData } = supabase.storage.from("past-questions").getPublicUrl(path);
      await supabase.from("profiles").update({ avatar_url: urlData.publicUrl }).eq("user_id", user.id);
      setProfile((p: any) => ({ ...p, avatar_url: urlData.publicUrl }));
      toast({ title: "Avatar updated!" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleNotifyToggle = (val: boolean) => {
    setNotifyUploads(val);
    localStorage.setItem("campusly_notify", val ? "true" : "false");
    toast({ title: val ? "Notifications enabled" : "Notifications disabled" });
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <div className="w-full md:max-w-3xl md:mx-auto md:min-h-screen md:border-x md:border-border/60 md:shadow-[0_0_0_1px_hsl(var(--border)/0.2)]">
      <div className="gradient-primary pt-14 pb-12 px-6 rounded-b-[2rem] flex flex-col items-center relative">
        <div className="absolute top-14 right-6 flex items-center gap-2">
          <button type="button" aria-label="Open profile card" onClick={() => setShowCard(true)}>
            <Share2 className="w-5 h-5 text-primary-foreground/70" />
          </button>
          <button type="button" aria-label="Edit profile" onClick={openEdit}>
            <Edit3 className="w-5 h-5 text-primary-foreground/70" />
          </button>
        </div>
        <label className="relative cursor-pointer">
          <div className="w-20 h-20 rounded-full bg-primary-foreground/20 flex items-center justify-center mb-3 overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary-foreground" />
            )}
          </div>
          <div className="absolute bottom-2 right-0 w-7 h-7 rounded-full bg-card flex items-center justify-center shadow-card">
            <Camera className="w-3.5 h-3.5 text-foreground" />
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
        </label>
        <h1 className="text-xl font-bold text-primary-foreground">{profile?.full_name || "Student"}</h1>
        <p className="text-primary-foreground/70 text-sm">{profile?.department || "No department set"}</p>
      </div>

      <PullToRefresh onRefresh={load}>
        <div className="px-5 -mt-4 space-y-4">
          {loading ? (
            <ProfileSkeleton />
          ) : (
            <>
              {/* Stats */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl p-5 shadow-card">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div><p className="text-2xl font-bold text-foreground">{uploadCount}</p><p className="text-xs text-muted-foreground">Uploads</p></div>
                  <div><p className="text-2xl font-bold text-foreground">{profile?.level || "-"}</p><p className="text-xs text-muted-foreground">Level</p></div>
                  <div><p className="text-2xl font-bold text-foreground">{profile?.school?.split(" ")[0] || "-"}</p><p className="text-xs text-muted-foreground">School</p></div>
                </div>
              </motion.div>

              {/* Info */}
              <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                <InfoRow icon={BookOpen} label="School" value={profile?.school || "-"} />
                <InfoRow icon={FileText} label="Department" value={profile?.department || "-"} />
                <InfoRow icon={User} label="Level" value={profile?.level ? `${profile.level} Level` : "-"} />
              </div>

              {/* Bookmarks */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Bookmarks</h3>
                {bookmarkedQuestions.length === 0 ? (
                  <div className="bg-card rounded-2xl p-5 shadow-card text-center">
                    <Bookmark className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No bookmarks yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Saved questions will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bookmarkedQuestions.map((q) => (
                      <div key={q.id} className="bg-card rounded-2xl p-4 shadow-card">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-accent-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground truncate">{q.course_code} - {q.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{q.department} - {q.level} Level - {q.year}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Settings */}
              <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    {theme === "dark" ? <Moon className="w-5 h-5 text-muted-foreground" /> : <Sun className="w-5 h-5 text-muted-foreground" />}
                    <div>
                      <p className="text-xs text-muted-foreground">Appearance</p>
                      <p className="text-sm font-medium text-foreground">{theme === "dark" ? "Dark Mode" : "Light Mode"}</p>
                    </div>
                  </div>
                  <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                </div>
                <div className="flex items-center justify-between px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Smart Notifications</p>
                      <p className="text-sm font-medium text-foreground">New uploads from dept</p>
                    </div>
                  </div>
                  <Switch checked={notifyUploads} onCheckedChange={handleNotifyToggle} />
                </div>
              </div>

              {/* Logout */}
              <Button onClick={handleLogout} variant="outline" className="w-full h-14 rounded-2xl text-destructive border-destructive/30 font-semibold">
                <LogOut className="w-5 h-5 mr-2" />Log Out
              </Button>
            </>
          )}
        </div>
      </PullToRefresh>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEdit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end" onClick={() => setShowEdit(false)}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }} onClick={(e) => e.stopPropagation()} className="bg-card w-full rounded-t-3xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-foreground">Edit Profile</h2>
                <button type="button" aria-label="Close edit profile" onClick={() => setShowEdit(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
              </div>
              <div className="flex flex-col gap-4">
                <Input placeholder="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} className="h-12 rounded-2xl bg-muted border-0" />
                <Select value={editDept} onValueChange={setEditDept}>
                  <SelectTrigger className="h-12 rounded-2xl bg-muted border-0"><SelectValue placeholder="Department" /></SelectTrigger>
                  <SelectContent>{departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={editLevel} onValueChange={setEditLevel}>
                  <SelectTrigger className="h-12 rounded-2xl bg-muted border-0"><SelectValue placeholder="Level" /></SelectTrigger>
                  <SelectContent>{levels.map((l) => <SelectItem key={l} value={l}>{l} Level</SelectItem>)}</SelectContent>
                </Select>
                <label className="flex items-center gap-3 p-3 rounded-2xl bg-muted cursor-pointer">
                  <Camera className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Change profile picture</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
                <Button onClick={saveProfile} disabled={saving} className="h-14 rounded-2xl gradient-primary text-primary-foreground font-semibold">
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Card Generator */}
      <ProfileCard open={showCard} onClose={() => setShowCard(false)} profile={profile} />

      </div>

      <BottomNav />
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }: { icon: any; label: string; value: string }) => (
  <div className="flex items-center gap-3 px-5 py-4 border-b border-border last:border-0">
    <Icon className="w-5 h-5 text-muted-foreground" />
    <div className="flex-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  </div>
);

export default ProfilePage;

