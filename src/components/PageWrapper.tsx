import { ReactNode, useEffect, useState, Suspense } from 'react';
import { usePathname } from '../hooks/useRouter';
import Layout from './Layout';
import ProtectedRoute from './ProtectedRoute';
import VerificationCheck from './VerificationCheck';
import { AppLayout } from '@/components/layout/AppLayout';

interface PageWrapperProps {
  children: ReactNode;
}

export default function PageWrapper({ children }: PageWrapperProps) {
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Determine active page from pathname
  const getActivePage = (): "dashboard" | "nutrition" | "workout" | "pricing" | "profile" | undefined => {
    if (!pathname) return undefined;
    if (pathname.startsWith('/dashboard')) return 'dashboard';
    if (pathname.startsWith('/nutrition')) return 'nutrition';
    if (pathname.startsWith('/workout')) return 'workout';
    if (pathname.startsWith('/pricing')) return 'pricing';
    if (pathname.startsWith('/profile')) return 'profile';
    return undefined;
  };

  // Don't apply protection to auth routes or API routes
  const isAuthRoute = pathname?.startsWith('/auth') || false;
  const isApiRoute = pathname?.startsWith('/api') || false;
  const isPublicRoute = pathname === '/' || !pathname;
  const isOnboardingRoute = pathname?.startsWith('/onboarding') || false;

  // Pages that should use AppLayout
  const shouldUseAppLayout = pathname && (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/nutrition') ||
    pathname.startsWith('/workout') ||
    pathname.startsWith('/pricing') ||
    pathname.startsWith('/profile')
  );

  // If we're on the client side and it's an auth route, don't apply protection
  if (isClient && (isAuthRoute || isApiRoute || isPublicRoute || isOnboardingRoute)) {
    if (shouldUseAppLayout) {
      return (
        <Layout>
          <Suspense fallback={<div className="min-h-screen bg-background">{children}</div>}>
          <AppLayout activePage={getActivePage()}>
            {children}
          </AppLayout>
          </Suspense>
        </Layout>
      );
    }
    return (
      <Layout>
        {children}
      </Layout>
    );
  }

  // Apply full protection for protected routes
  if (shouldUseAppLayout) {
    return (
      <ProtectedRoute>
        <VerificationCheck>
          <Layout>
            <Suspense fallback={<div className="min-h-screen bg-background">{children}</div>}>
            <AppLayout activePage={getActivePage()}>
              {children}
            </AppLayout>
            </Suspense>
          </Layout>
        </VerificationCheck>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <VerificationCheck>
        <Layout>
          {children}
        </Layout>
      </VerificationCheck>
    </ProtectedRoute>
  );
}
