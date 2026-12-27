import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { StorageService } from '../services/storage.service';
import { ApiService } from '../services/api.service';
import { UserRole, StudentProfile } from '../types';

interface AuthState {
  user: User | null;
  student: StudentProfile | null;
  role: UserRole | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string, role: 'dashboard' | 'admin') => Promise<{ error: string | null }>;
  signInStudent: (email: string, apiKey: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  student: null,
  role: null,
  session: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signInStudent: async () => ({ error: null }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check for student session first
        const savedRole = await StorageService.getUserRole();
        if (savedRole === 'alunos') {
          const studentData = await StorageService.getStudentData<StudentProfile>();
          if (studentData) {
            setStudent(studentData);
            setRole('alunos');
            setLoading(false);
            return;
          }
        }

        // Check Supabase session
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        if (existingSession) {
          setSession(existingSession);
          setUser(existingSession.user);
          const savedUserRole = await StorageService.getUserRole();
          setRole((savedUserRole as UserRole) || 'dashboard');
        }
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
        setRole(null);
        setStudent(null);
      } else if (newSession) {
        setSession(newSession);
        setUser(newSession.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (
    email: string,
    password: string,
    userRole: 'dashboard' | 'admin'
  ): Promise<{ error: string | null }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (!data.session) return { error: 'No session returned' };

      if (userRole === 'admin') {
        // Verify admin role via metadata or DB
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profile?.role !== 'admin') {
          await supabase.auth.signOut();
          return { error: 'Acesso negado. Conta não tem permissão de administrador.' };
        }
      }

      setSession(data.session);
      setUser(data.user);
      setRole(userRole);
      await StorageService.setUserRole(userRole);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Sign in failed' };
    }
  }, []);

  const signInStudent = useCallback(async (
    email: string,
    apiKey: string
  ): Promise<{ error: string | null }> => {
    try {
      const { data, error } = await ApiService.validateApiKey(email, apiKey);
      if (error || !data) return { error: error || 'Credenciais inválidas' };

      setStudent(data);
      setRole('alunos');
      await StorageService.setApiKey(apiKey);
      await StorageService.setUserRole('alunos');
      await StorageService.setStudentData(data);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Sign in failed' };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (role === 'alunos') {
      await StorageService.clearAll();
    } else {
      await supabase.auth.signOut();
      await StorageService.clearAll();
    }
    setUser(null);
    setStudent(null);
    setSession(null);
    setRole(null);
  }, [role]);

  return (
    <AuthContext.Provider value={{ user, student, role, session, loading, signIn, signInStudent, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
