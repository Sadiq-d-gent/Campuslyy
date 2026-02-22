import { motion, AnimatePresence } from "framer-motion";
import { X, User } from "lucide-react";

interface PublicProfilePopupProps {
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

const PublicProfilePopup = ({ open, onClose, profile }: PublicProfilePopupProps) => (
  <AnimatePresence>
    {open && profile && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center px-6"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-6 shadow-elevated w-full max-w-xs text-center">
          <div className="flex justify-end mb-2">
            <button type="button" aria-label="Close profile popup" onClick={onClose}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-3 overflow-hidden">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-accent-foreground" />
            )}
          </div>
          <h3 className="text-lg font-bold text-foreground">{profile.full_name || "Student"}</h3>
          {profile.department && <p className="text-sm text-muted-foreground mt-0.5">{profile.department}</p>}
          {profile.level && <p className="text-xs text-muted-foreground">{profile.level} Level</p>}
          {profile.school && <p className="text-xs text-muted-foreground mt-1">{profile.school}</p>}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default PublicProfilePopup;
