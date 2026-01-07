import { useEffect } from 'react';
import { useRouter } from '../hooks/useRouter';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const { loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to auth page if not authenticated
    if (!loading) {
      // Check auth status and redirect to auth if not authenticated
      const timer = setTimeout(() => {
        router.replace('/auth');
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
