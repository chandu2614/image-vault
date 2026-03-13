import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import {
  ImagePlus,
  Images,
  Loader2,
  Lock,
  LogOut,
  Shield,
  Unlock,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteImage, useGetAllUserImages } from "../hooks/useQueries";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import ImageCard from "./ImageCard";
import UploadModal from "./UploadModal";

type Filter = "all" | "locked" | "unlocked";

const SKELETON_IDS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];

export default function GalleryPage() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: images = [], isLoading } = useGetAllUserImages();
  const { mutate: deleteImage, isPending: isDeleting } = useDeleteImage();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 6)}...${principal.slice(-4)}`
    : "";

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const filteredImages = images.filter((img) => {
    if (filter === "locked") return img.isLocked;
    if (filter === "unlocked") return !img.isLocked;
    return true;
  });

  const lockedCount = images.filter((i) => i.isLocked).length;
  const unlockedCount = images.filter((i) => !i.isLocked).length;

  const handleDeleteConfirm = () => {
    if (!pendingDelete) return;
    deleteImage(pendingDelete, {
      onSuccess: () => {
        toast.success("Image removed from vault");
        setPendingDelete(null);
      },
      onError: () => {
        toast.error("Failed to delete image");
        setPendingDelete(null);
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="bottom-right" />

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <h1 className="font-display text-xl font-bold gold-shimmer">
              ImageVault
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground border border-border rounded-full px-3 py-1.5">
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3 text-primary" />
                {lockedCount} locked
              </span>
              <span className="w-px h-3 bg-border" />
              <span className="flex items-center gap-1">
                <Unlock className="w-3 h-3" />
                {unlockedCount} unlocked
              </span>
            </div>
            <div className="text-xs text-muted-foreground hidden sm:block">
              {shortPrincipal}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground">
              My Vault
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {images.length} {images.length === 1 ? "image" : "images"} secured
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
              <TabsList className="bg-secondary border border-border h-9">
                <TabsTrigger
                  value="all"
                  className="text-xs px-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  data-ocid="gallery.filter.tab"
                >
                  All
                </TabsTrigger>
                <TabsTrigger
                  value="locked"
                  className="text-xs px-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  data-ocid="gallery.filter.tab"
                >
                  <Lock className="w-3 h-3 mr-1" />
                  Locked
                </TabsTrigger>
                <TabsTrigger
                  value="unlocked"
                  className="text-xs px-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  data-ocid="gallery.filter.tab"
                >
                  Unlocked
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Button
              data-ocid="gallery.upload_button"
              onClick={() => setUploadOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold h-9"
            >
              <ImagePlus className="w-4 h-4 mr-1.5" />
              Add Image
            </Button>
          </div>
        </div>

        {isLoading && (
          <div
            data-ocid="gallery.loading_state"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {SKELETON_IDS.map((id) => (
              <div
                key={id}
                className="bg-card border border-border rounded-lg overflow-hidden"
              >
                <Skeleton className="aspect-square w-full" />
                <div className="p-3 space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredImages.length === 0 && (
          <motion.div
            data-ocid="gallery.empty_state"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted/40 border border-border flex items-center justify-center mb-5">
              <Images className="w-9 h-9 text-muted-foreground/40" />
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground/70 mb-2">
              {filter === "all" ? "Your vault is empty" : `No ${filter} images`}
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              {filter === "all"
                ? "Upload your first image to start securing your memories."
                : `You have no ${filter} images yet.`}
            </p>
            {filter === "all" && (
              <Button
                onClick={() => setUploadOpen(true)}
                className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold"
              >
                <ImagePlus className="w-4 h-4 mr-2" />
                Upload First Image
              </Button>
            )}
          </motion.div>
        )}

        {!isLoading && filteredImages.length > 0 && (
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredImages.map((image, idx) => (
                <ImageCard
                  key={image.id}
                  image={image}
                  index={idx}
                  onDelete={(id) => setPendingDelete(id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <footer className="border-t border-border mt-16 py-6">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-muted-foreground/50">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/60 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />

      <DeleteConfirmDialog
        open={!!pendingDelete}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPendingDelete(null)}
      />

      {isDeleting && (
        <div className="fixed inset-0 bg-background/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-card border border-border rounded-lg p-6 flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
            <span className="text-sm">Removing from vault...</span>
          </div>
        </div>
      )}
    </div>
  );
}
