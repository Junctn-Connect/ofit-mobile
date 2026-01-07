import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from '../../../hooks/useRouter';
import { supabase } from '../../../integrations/supabase/client';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const run = async () => {
      try {
        // Handle fragment params (e.g., #type=signup&token_hash=...)
        const hash = typeof window !== 'undefined' ? window.location.hash : '';
        const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

        const type = (hashParams.get('type') || searchParams.get('type') || 'signup') as
          | 'signup'
          | 'magiclink'
          | 'recovery'
          | 'invite'
          | 'email_change';

        const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');
        const tokenHash = hashParams.get('token_hash') || searchParams.get('token_hash') || searchParams.get('token');

        // If Supabase redirected with session tokens in the URL fragment, set the session
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (!error) {
            //router.replace('/auth?message=' + encodeURIComponent('Email verification successful. You can sign in now.'));

            // OAuth users are already verified, send them directly to dashboard
            router.replace('/dashboard');
            return;
          }
        }

        if (tokenHash) {
          const { error } = await supabase.auth.verifyOtp({
            type,
            token_hash: tokenHash,
          });

          if (!error) {
            router.replace('/auth?message=' + encodeURIComponent('Email verification successful. You can sign in now.'));
            return;
          }
        }

        // Fallback: if there's a code param (OAuth PKCE), let API handle it
        const code = searchParams.get('code');
        if (code) {
          // Send to API callback to exchange session and continue default flow
          const next = searchParams.get('next') || '/dashboard';
          router.replace(`/api/auth/callback?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`);
          return;
        }

        router.replace('/auth?message=' + encodeURIComponent('Verification link invalid or expired. Request a new verification email.'));
      } catch {
        router.replace('/auth?message=' + encodeURIComponent('Verification link invalid or expired. Request a new verification email.'));
      }
    };

    run();
  }, [router, searchParams]);

  return null;
}

export default function AuthCallback() {
  return (
    <Suspense fallback={null}>
      <AuthCallbackContent />
    </Suspense>
  );
}
