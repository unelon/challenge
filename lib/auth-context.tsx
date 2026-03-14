import * as Linking from 'expo-linking';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

export interface Challenge {
  id: string;
  user_id: string;
  habit_name: string;
  habit_icon: string;
  duration_days: number;
  started_at: string;
  created_at: string;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  challenges: Challenge[];
  challengesLoading: boolean;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  addChallenge: (habitName: string, habitIcon: string, durationDays: number) => Promise<void>;
  resetChallenge: (challengeId: string) => Promise<void>;
  refreshChallenges: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [challengesLoading, setChallengesLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
        fetchChallenges(session.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
        fetchChallenges(session.user.id);
      } else {
        setProfile(null);
        setChallenges([]);
      }
    });

    // Handle deep link when app is already open
    const linkingSub = Linking.addEventListener('url', ({ url }) => {
      handleAuthDeepLink(url);
    });

    // Handle deep link that launched the app
    Linking.getInitialURL().then((url) => {
      if (url) handleAuthDeepLink(url);
    });

    return () => {
      subscription.unsubscribe();
      linkingSub.remove();
    };
  }, []);

  async function handleAuthDeepLink(url: string) {
    const parsed = Linking.parse(url);
    const code = parsed.queryParams?.code as string | undefined;
    if (code) {
      await supabase.auth.exchangeCodeForSession(code);
    }
  }

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) setProfile(data);
  }

  async function fetchChallenges(userId: string) {
    setChallengesLoading(true);
    const { data } = await supabase
      .from('challenges')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    setChallenges(data ?? []);
    setChallengesLoading(false);
  }

  async function signUp(email: string, password: string, fullName: string) {
    const redirectUrl = Linking.createURL('/');
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: redirectUrl,
      },
    });
    if (error) throw error;
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async function addChallenge(habitName: string, habitIcon: string, durationDays: number) {
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('challenges')
      .insert({
        user_id: user.id,
        habit_name: habitName,
        habit_icon: habitIcon,
        duration_days: durationDays,
        started_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) throw error;
    if (data) setChallenges((prev) => [...prev, data]);
  }

  async function resetChallenge(challengeId: string) {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from('challenges')
      .update({ started_at: now })
      .eq('id', challengeId);
    if (error) throw error;
    setChallenges((prev) =>
      prev.map((c) => (c.id === challengeId ? { ...c, started_at: now } : c))
    );
  }

  async function refreshChallenges() {
    if (user) await fetchChallenges(user.id);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        challenges,
        challengesLoading,
        loading,
        signUp,
        signIn,
        signOut,
        addChallenge,
        resetChallenge,
        refreshChallenges,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
