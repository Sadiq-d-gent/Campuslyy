import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/BottomNav";

const gradePoints: Record<string, number> = {
  A: 5.0, B: 4.0, C: 3.0, D: 2.0, E: 1.0, F: 0.0,
};

const CGPAPage = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [courseCode, setCourseCode] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [creditUnits, setCreditUnits] = useState("");
  const [grade, setGrade] = useState("");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadRecords = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("cgpa_records").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setRecords(data || []);
  };

  useEffect(() => { loadRecords(); }, []);

  const addRecord = async () => {
    if (!courseCode || !courseTitle || !creditUnits || !grade || !semester) {
      toast({ title: "Fill all fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("cgpa_records").insert({
        user_id: user.id,
        course_code: courseCode.toUpperCase(),
        course_title: courseTitle,
        credit_units: parseInt(creditUnits),
        grade,
        semester,
      });
      if (error) throw error;
      setCourseCode(""); setCourseTitle(""); setCreditUnits(""); setGrade(""); setSemester("");
      loadRecords();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id: string) => {
    await supabase.from("cgpa_records").delete().eq("id", id);
    loadRecords();
  };

  const totalPoints = records.reduce((sum, r) => sum + (gradePoints[r.grade] || 0) * r.credit_units, 0);
  const totalUnits = records.reduce((sum, r) => sum + r.credit_units, 0);
  const cgpa = totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : "0.00";

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <div className="w-full md:max-w-3xl md:mx-auto md:min-h-screen md:border-x md:border-border/60 md:shadow-[0_0_0_1px_hsl(var(--border)/0.2)]">
      <div className="gradient-primary pt-14 pb-6 px-6 rounded-b-[2rem]">
        <h1 className="text-2xl font-bold text-primary-foreground">CGPA Calculator</h1>
        <p className="text-primary-foreground/70 text-sm mt-1">Track your academic performance</p>
      </div>

      <div className="px-5 -mt-4 space-y-4">
        {/* CGPA Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card rounded-2xl p-6 shadow-card text-center"
        >
          <p className="text-sm text-muted-foreground mb-1">Your CGPA</p>
          <p className="text-5xl font-extrabold text-gradient">{cgpa}</p>
          <p className="text-sm text-muted-foreground mt-2">
            {totalUnits} credit units · {records.length} courses
          </p>
        </motion.div>

        {/* Add Course */}
        <div className="bg-card rounded-2xl p-4 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Add Course</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Course Code"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className="h-11 rounded-xl bg-muted border-0 text-sm"
            />
            <Input
              placeholder="Course Title"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="h-11 rounded-xl bg-muted border-0 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              placeholder="Units"
              value={creditUnits}
              onChange={(e) => setCreditUnits(e.target.value)}
              type="number"
              className="h-11 rounded-xl bg-muted border-0 text-sm"
            />
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="h-11 rounded-xl bg-muted border-0 text-sm">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(gradePoints).map(g => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger className="h-11 rounded-xl bg-muted border-0 text-sm">
                <SelectValue placeholder="Sem" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1st">1st</SelectItem>
                <SelectItem value="2nd">2nd</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={addRecord}
            disabled={loading}
            className="w-full h-11 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold"
          >
            <Plus className="w-4 h-4 mr-1" />
            {loading ? "Adding..." : "Add Course"}
          </Button>
        </div>

        {/* Records List */}
        {records.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Your Courses</h3>
            {records.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-card rounded-2xl p-3 shadow-card flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-accent-foreground">{r.grade}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{r.course_code} - {r.course_title}</p>
                  <p className="text-xs text-muted-foreground">{r.credit_units} units · {r.semester} semester</p>
                </div>
                <button type="button" aria-label="Delete course record" onClick={() => deleteRecord(r.id)} className="text-muted-foreground shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      </div>

      <BottomNav />
    </div>
  );
};

export default CGPAPage;
