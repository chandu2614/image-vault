import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2, Lock, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: "url('/assets/generated/vault-bg.dim_1920x1080.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/80" />
      <div className="absolute inset-0 vault-grid opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 text-center max-w-md mx-auto px-6"
      >
        {/* Icon cluster */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <Shield className="w-12 h-12 text-primary" strokeWidth={1.5} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center">
              <Lock className="w-4 h-4 text-primary" strokeWidth={2} />
            </div>
          </div>
        </motion.div>

        <motion.h1
          className="font-display text-5xl font-bold mb-3 gold-shimmer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          ImageVault
        </motion.h1>

        <motion.p
          className="text-muted-foreground text-lg mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Your private image sanctuary
        </motion.p>

        <motion.p
          className="text-muted-foreground/60 text-sm mb-10 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Upload, organize, and lock your images with military-grade security.
          Your vault, your rules.
        </motion.p>

        <motion.div
          className="flex flex-col gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold py-6 text-base shadow-gold transition-all duration-300"
            data-ocid="auth.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />{" "}
                Authenticating...
              </>
            ) : (
              <>
                <Shield className="mr-2 h-5 w-5" /> Enter Your Vault
              </>
            )}
          </Button>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          className="flex gap-3 justify-center mt-10 flex-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {[
            { icon: Lock, label: "Lock & Protect" },
            { icon: Eye, label: "Private Gallery" },
            { icon: EyeOff, label: "Hidden Content" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 text-xs text-muted-foreground/70 bg-muted/30 border border-border/50 px-3 py-1.5 rounded-full"
            >
              <Icon className="w-3 h-3 text-primary/70" />
              {label}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
