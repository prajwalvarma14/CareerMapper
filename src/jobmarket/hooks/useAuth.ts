import { useEffect, useState } from 'react';
import { supabase } from '@/jobmarket/lib/supabase';
import type { Profile } from '@/jobmarket/types/supabase';

interface UseAuthResult {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const fetchProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Profile;
};

export function useAuth(): UseAuthResult {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const currentProfile = await fetchProfile(session.user.id);
          setProfile(currentProfile);
        }
      } catch (initializeError) {
        console.error('Failed to initialize Supabase session:', initializeError);
        setError('Unable to connect to Supabase. Check your project URL and anon key.');
      } finally {
        setLoading(false);
      }
    };

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const currentProfile = await fetchProfile(session.user.id);
        setProfile(currentProfile);
      } else {
        setProfile(null);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data.session?.user) {
      const currentProfile = await fetchProfile(data.session.user.id);
      if (!currentProfile) {
        setError('No admin profile found for this user.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      setProfile(currentProfile);
    }

    setLoading(false);
  };

  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setProfile(null);
    setLoading(false);
  };

  return {
    profile,
    loading,
    error,
    signIn,
    signOut,
  };
}
