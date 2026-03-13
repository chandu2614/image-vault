import { Skeleton } from "@/components/ui/skeleton";
import GalleryPage from "./components/GalleryPage";
import LoginPage from "./components/LoginPage";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  return <GalleryPage />;
}
