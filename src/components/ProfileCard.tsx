import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Share2, GraduationCap, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import html2canvas from "html2canvas";

interface ProfileCardProps {
  open: boolean;
  onClose: () => void;
  profile: {
    full_name?: string;
    department?: string;
    level?: string;
    avatar_url?: string;
    school?: string;
  } | null;
}

const ProfileCard = ({ open, onClose, profile }: ProfileCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const downloadCard = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 3, backgroundColor: null });
    const link = document.createElement("a");
    link.download = `${profile?.full_name || "campusly"}-card.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const shareCard = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 3, backgroundColor: null });
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "campusly-card.png", { type: "image/png" });
      if (navigator.share) {
        await navigator.share({ files: [file], title: "My Campusly Profile" });
      } else {
        downloadCard();
      }
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center px-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4"
          >
            <div className="flex justify-end">
              <button type="button" aria-label="Close profile card" onClick={onClose}><X className="w-6 h-6 text-primary-foreground" /></button>
            </div>

            <div ref={cardRef} className="rounded-3xl overflow-hidden shadow-elevated gradient-primary">
              <div className="p-8 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-primary-foreground/20 flex items-center justify-center mb-4 overflow-hidden border-4 border-primary-foreground/30">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" crossOrigin="anonymous" />
                  ) : (
                    <User className="w-12 h-12 text-primary-foreground" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-primary-foreground mb-1">{profile?.full_name || "Student"}</h2>
                {profile?.department && <p className="text-primary-foreground/80 text-sm">{profile.department}</p>}
                {profile?.level && <p className="text-primary-foreground/60 text-xs mt-0.5">{profile.level} Level</p>}
                <div className="mt-6 flex items-center gap-2 opacity-50">
                  <GraduationCap className="w-4 h-4 text-primary-foreground" />
                  <span className="text-xs text-primary-foreground font-medium">Campusly</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={downloadCard} className="flex-1 h-12 rounded-2xl bg-card text-foreground font-semibold">
                <Download className="w-4 h-4 mr-2" /> Download
              </Button>
              <Button onClick={shareCard} className="flex-1 h-12 rounded-2xl gradient-primary text-primary-foreground font-semibold">
                <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProfileCard;
