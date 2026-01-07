import { useState, useEffect, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  verified: boolean;
  created_at: string;
  updated_at: string;
};


// Helper function to get or create user profile
const getOrCreateProfile = async (user: User): Promise<UserProfile | null> => {
  try {
    console.log('🔍 Checking profile for user:', user.email, 'ID:', user.id);

    // First check if profile already exists
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    console.log('Profile lookup result:', {
      found: !!existingProfile,
      error: fetchError?.message,
      errorCode: fetchError?.code
    });

    if (existingProfile && !fetchError) {
      console.log('✅ Found existing profile for user:', user.email);
      return existingProfile;
    }

    // Profile doesn't exist, create it
    console.log('📝 Creating new profile for user:', user.email);

    const newProfile = {
      id: user.id,
      email: user.email || '', // Ensure email is always a string
      full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
    };

    console.log('Profile data to insert:', newProfile);

    const { data: createdProfile, error: createError } = await supabase
      .from('profiles')
      .insert(newProfile)
      .select()
      .single();

    if (createError) {
      console.error('❌ Error creating profile:', createError);
      console.error('Error details:', {
        message: createError.message,
        code: createError.code,
        details: createError.details,
        hint: createError.hint
      });
      return null;
    }

    console.log('✅ Successfully created profile for user:', user.email);
    return createdProfile;

  } catch (error) {
    console.error('💥 Exception in getOrCreateProfile:', error);
    return null;
  }
};

interface UseAuthReturn {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isVerified: boolean;
  verificationPolling: boolean;
  isAdmin: boolean;
  isAgencyOwner: boolean;
  hasAdminAccess: boolean;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<{ error: string | null }>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [verificationPolling, setVerificationPolling] = useState(false);

  useEffect(() => {
    let mounted = true;

    // Lightweight auth state listener - no blocking operations
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        if (!mounted) return;

        // Update auth state immediately (non-blocking)
        setSession(session);
        setUser(session?.user ?? null);
        setProfile(null); // Reset profile, will be loaded separately if needed
        setLoading(false);

        // Load profile asynchronously (non-blocking)
        if (session?.user) {
          // Capture session data to avoid closure issues
          const userId = session.user.id;
          const userEmail = session.user.email;
          const userMetadata = session.user.user_metadata;

          setTimeout(async () => {
            if (!mounted) return;

            try {
              let profile: UserProfile | null = null;

              // First, try to get existing profile
              const { data: existingProfile, error: fetchError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

              if (existingProfile && !fetchError) {
                console.log('✅ Found existing profile for user:', userEmail);
                profile = existingProfile;
              } else if (fetchError?.code === 'PGRST116') { // Profile not found
                console.log('📝 Profile not found, creating new profile for OAuth user:', userEmail);

                // Create new profile for OAuth user
                const newProfile = {
                  id: userId,
                  email: userEmail || '', // Ensure email is always a string
                  full_name: userMetadata?.full_name || userMetadata?.name || null,
                };

                console.log('Profile data to create:', newProfile);

                const { data: createdProfile, error: createError } = await supabase
                  .from('profiles')
                  .upsert(newProfile, {
                    onConflict: 'id',
                    ignoreDuplicates: true
                  })
                  .select()
                  .single();

                if (createError) {
                  console.error('❌ Error creating OAuth profile:', createError);
                  console.error('Create error details:', {
                    message: createError.message,
                    code: createError.code,
                    details: createError.details,
                    hint: createError.hint
                  });
                } else {
                  console.log('✅ Successfully created OAuth profile for user:', userEmail);
                  profile = createdProfile;
                }
              } else {
                console.error('❌ Error fetching profile:', fetchError);
              }

              // If we have a profile, set it
              if (mounted && profile) {
                setProfile(profile);

                // If profile is not verified, start polling for verification
                if (!profile.verified) {
                  console.log('Profile not verified, starting verification polling');
                  setVerificationPolling(true);
                  startVerificationPolling(profile.id);
                }
              }
            } catch (error) {
              console.error('Profile load failed:', error);
            }
          }, 0);
        }
      }
    );

    // Get initial session (non-blocking)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;

      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      // Load profile for initial session
      if (session?.user) {
        // Capture session data to avoid closure issues
        const userId = session.user.id;
        const userEmail = session.user.email;
        const userMetadata = session.user.user_metadata;

        setTimeout(async () => {
          if (!mounted) return;

          try {
            let profile: UserProfile | null = null;

            // First, try to get existing profile
            const { data: existingProfile, error: fetchError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .single();

            if (existingProfile && !fetchError) {
              console.log('✅ Found existing profile for user on init:', userEmail);
              profile = existingProfile;
            } else if (fetchError?.code === 'PGRST116') { // Profile not found
              console.log('📝 Profile not found on init, creating new profile for OAuth user:', userEmail);

              // Create new profile for OAuth user
              const newProfile = {
                id: userId,
                email: userEmail || '', // Ensure email is always a string
                full_name: userMetadata?.full_name || userMetadata?.name || null,
              };

              console.log('Initial profile data to create:', newProfile);

              const { data: createdProfile, error: createError } = await supabase
                .from('profiles')
                .upsert(newProfile, {
                  onConflict: 'id',
                  ignoreDuplicates: true
                })
                .select()
                .single();

              if (createError) {
                console.error('❌ Error creating initial OAuth profile:', createError);
                console.error('Create error details:', {
                  message: createError.message,
                  code: createError.code,
                  details: createError.details,
                  hint: createError.hint
                });
              } else {
                console.log('✅ Successfully created initial OAuth profile for user:', userEmail);
                profile = createdProfile;
              }
            } else {
              console.error('❌ Error fetching initial profile:', fetchError);
            }

            // If we have a profile, set it
            if (mounted && profile) {
              setProfile(profile);

              // If profile is not verified, start polling for verification
              if (!profile.verified) {
                console.log('Profile not verified on init, starting verification polling');
                setVerificationPolling(true);
                startVerificationPolling(profile.id);
              }
            }
          } catch (error) {
            console.error('Initial profile load failed:', error);
          }
        }, 0);
      }
    });

    // Verification polling function
    const startVerificationPolling = (profileId: string) => {
      const pollInterval = setInterval(async () => {
        if (!mounted) {
          clearInterval(pollInterval);
          return;
        }

        try {
          const { data: updatedProfile, error } = await supabase
            .from('profiles')
            .select('verified')
            .eq('id', profileId)
            .single();

          if (!error && updatedProfile?.verified) {
            console.log('Profile verified! Updating local state and redirecting to dashboard');
            setVerificationPolling(false);
            clearInterval(pollInterval);

            // Reload the full profile to get all data
            const { data: fullProfile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', profileId)
              .single();

            if (fullProfile) {
              setProfile(fullProfile);
              // Force a redirect to dashboard since user is now verified
              window.location.href = '/dashboard';
            }
          }
        } catch (error) {
          console.error('Error polling for verification:', error);
        }
      }, 3000); // Poll every 3 seconds

      // Stop polling after 5 minutes
      setTimeout(() => {
        if (mounted) {
          console.log('Stopping verification polling after timeout');
          setVerificationPolling(false);
          clearInterval(pollInterval);
        }
      }, 5 * 60 * 1000); // 5 minutes
    };

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Authentication methods using Supabase directly (simpler approach)
  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { error: error.message };
      }

      // Create profile if it doesn't exist after successful sign up
      if (data?.user) {
        try {
          await getOrCreateProfile(data.user);
        } catch (profileError) {
          console.error('Error creating profile after sign up:', profileError);
        }
      }

      return { error: null };
    } catch (error) {
      return { error: 'Network error occurred' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      // Handle profile creation after successful sign in
      if (data?.user) {
        try {
          // Get or create the profile
          const profile = await getOrCreateProfile(data.user);
        } catch (profileError) {
          console.error('Error creating profile after sign in:', profileError);
        }
      }

      return { error: null };
    } catch (error) {
      return { error: 'Network error occurred' };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Failed to initiate Google sign-in' };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
        return { error: error.message };
      }
      return { error: null };
    } catch (error) {
      console.error('Error signing out:', error);
      return { error: 'Failed to sign out' };
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    isVerified: profile ? profile.verified === true : false,
    verificationPolling,
    isAdmin: profile ? profile.role === 'admin' : false,
    isAgencyOwner: profile ? profile.role === 'agency_owner' : false,
    hasAdminAccess: profile ? (profile.role === 'admin' || profile.role === 'agency_owner') : false,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  };
};
