import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useUploadImage } from "../hooks/useQueries";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function UploadModal({ open, onClose }: UploadModalProps) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const { mutateAsync: upload, isPending, isSuccess } = useUploadImage();

  const handleFile = useCallback(
    (f: File) => {
      if (!f.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setFile(f);
      const url = URL.createObjectURL(f);
      setPreview(url);
      if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
    },
    [title],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    try {
      setProgress(0);
      await upload({ title: title.trim(), file, onProgress: setProgress });
      toast.success("Image uploaded to your vault!");
      setTimeout(() => {
        handleClose();
      }, 1000);
    } catch {
      toast.error("Upload failed. Please try again.");
    }
  };

  const handleClose = () => {
    setTitle("");
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setProgress(0);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        className="bg-card border-border max-w-lg"
        data-ocid="upload.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-foreground flex items-center gap-2">
            <ImagePlus className="w-6 h-6 text-primary" />
            Add to Vault
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Dropzone as label wrapping file input */}
          <label
            data-ocid="upload.dropzone"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative block cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200 overflow-hidden ${
              isDragging
                ? "border-primary bg-primary/10"
                : file
                  ? "border-primary/50 bg-secondary/50"
                  : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
            style={{ minHeight: "180px" }}
          >
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <AnimatePresence mode="wait">
              {preview ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative"
                >
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFile(null);
                      if (preview) URL.revokeObjectURL(preview);
                      setPreview(null);
                    }}
                    className="absolute top-2 right-2 p-1 rounded-full bg-background/80 hover:bg-background text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground truncate">
                    {file?.name}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-44 gap-3"
                >
                  <div className="w-14 h-14 rounded-full bg-muted/50 border border-border flex items-center justify-center">
                    <Upload className="w-7 h-7 text-primary/70" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground/80">
                      Drop image here or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, GIF, WebP up to 50MB
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </label>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="img-title" className="text-sm text-foreground/80">
              Image Title
            </Label>
            <Input
              id="img-title"
              data-ocid="upload.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sunset at Santorini"
              className="bg-input border-border focus-visible:ring-ring"
              required
            />
          </div>

          {/* Progress */}
          <AnimatePresence>
            {isPending && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                data-ocid="upload.loading_state"
                className="space-y-1.5"
              >
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Uploading to vault...</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-1.5" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 border-border"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="upload.submit_button"
              disabled={!file || !title.trim() || isPending || isSuccess}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" /> Uploaded!
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" /> Upload to Vault
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
