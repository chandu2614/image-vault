import { Button } from "@/components/ui/button";
import { Eye, Loader2, Lock, Trash2, Unlock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Image } from "../backend";
import { useLockImage, useUnlockImage } from "../hooks/useQueries";

interface ImageCardProps {
  image: Image;
  index: number;
  onDelete: (id: string) => void;
}

export default function ImageCard({ image, index, onDelete }: ImageCardProps) {
  const [revealed, setRevealed] = useState(false);
  const { mutate: lock, isPending: isLocking } = useLockImage();
  const { mutate: unlock, isPending: isUnlocking } = useUnlockImage();
  const isProcessing = isLocking || isUnlocking;

  const ocidIndex = index + 1;
  const imgUrl = image.blob.getDirectURL();

  const handleLockToggle = () => {
    if (image.isLocked) {
      unlock(image.id);
      setRevealed(false);
    } else {
      lock(image.id);
    }
  };

  return (
    <motion.div
      data-ocid={`image.card.${ocidIndex}`}
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.88 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="group relative bg-card border border-border rounded-lg overflow-hidden card-glow transition-all duration-300"
    >
      {/* Image area */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={imgUrl}
          alt={image.title}
          className={`w-full h-full object-cover transition-all duration-500 ${
            image.isLocked && !revealed
              ? "blur-xl scale-110"
              : "blur-0 scale-100"
          }`}
        />

        {/* Lock overlay */}
        <AnimatePresence>
          {image.isLocked && !revealed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lock-overlay absolute inset-0 flex flex-col items-center justify-center gap-2"
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              >
                <Lock className="w-12 h-12 text-primary" strokeWidth={1.5} />
              </motion.div>
              <span className="text-xs font-semibold tracking-widest uppercase text-primary/80">
                Locked
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Peek reveal for locked images */}
        {image.isLocked && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            className="absolute top-2 left-2 p-1.5 rounded-full bg-background/70 hover:bg-background/90 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all duration-200"
            title={revealed ? "Hide" : "Peek"}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Action buttons overlay on hover */}
        <div className="absolute bottom-0 left-0 right-0 p-2 flex gap-1.5 translate-y-full group-hover:translate-y-0 transition-transform duration-200 bg-gradient-to-t from-background/90 to-transparent">
          <Button
            data-ocid={`image.lock_button.${ocidIndex}`}
            size="sm"
            onClick={handleLockToggle}
            disabled={isProcessing}
            className={`flex-1 h-8 text-xs font-semibold ${
              image.isLocked
                ? "bg-primary/20 border border-primary/50 text-primary hover:bg-primary/30"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
            variant={image.isLocked ? "outline" : "default"}
          >
            {isProcessing ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : image.isLocked ? (
              <>
                <Unlock className="h-3 w-3 mr-1" /> Unlock
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 mr-1" /> Lock
              </>
            )}
          </Button>
          <Button
            data-ocid={`image.delete_button.${ocidIndex}`}
            size="sm"
            variant="ghost"
            onClick={() => onDelete(image.id)}
            disabled={isProcessing}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Card footer */}
      <div className="px-3 py-2.5 flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {image.title}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(
              Number(image.uploadTime) / 1_000_000,
            ).toLocaleDateString()}
          </p>
        </div>
        {image.isLocked && (
          <div className="ml-2 flex-shrink-0">
            <Lock className="w-4 h-4 text-primary/60" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
