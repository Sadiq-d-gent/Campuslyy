import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const departments = [
  "Computer Science", "Software Engineering", "Information Technology",
  "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Medicine", "Pharmacy", "Nursing", "Law", "Economics",
  "Business Administration", "Accounting", "Mass Communication",
  "English", "History", "Mathematics", "Physics", "Chemistry", "Biology",
];

const levels = ["100", "200", "300", "400", "500", "600"];

interface ProfileSetupProps {
  userId: string;
  onComplete: () => void;
}

const ProfileSetup = ({ userId, onComplete }: ProfileSetupProps) => {
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!department || !level) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ department, level, onboarding_completed: true })
        .eq("user_id", userId);
      if (error) throw error;
      onComplete();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="gradient-primary pt-16 pb-12 px-6 rounded-b-[2rem]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-primary-foreground">Campusly</span>
        </div>
        <h1 className="text-2xl font-bold text-primary-foreground mt-6">Complete Your Profile</h1>
        <p className="text-primary-foreground/70 mt-1">Tell us about yourself</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 px-6 pt-8 flex flex-col gap-5"
      >
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">School</label>
          <div className="h-14 rounded-2xl bg-muted flex items-center px-4 text-muted-foreground">
            Bayero University Kano
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Department</label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="h-14 rounded-2xl bg-muted border-0 text-base">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Level</label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="h-14 rounded-2xl bg-muted border-0 text-base">
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent>
              {levels.map((l) => (
                <SelectItem key={l} value={l}>{l} Level</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="h-14 rounded-2xl gradient-primary text-primary-foreground text-base font-semibold mt-4"
          size="lg"
        >
          {loading ? "Saving..." : "Continue"}
          <ChevronRight className="w-5 h-5 ml-1" />
        </Button>
      </motion.div>
    </div>
  );
};

export default ProfileSetup;
