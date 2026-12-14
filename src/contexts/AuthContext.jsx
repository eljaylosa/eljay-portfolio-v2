import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Always use the latest user information from the session.
  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  // Initialize session and listen for authentication changes.
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    async function initializeSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setAuthError(error.message);
      }

      setSession(data?.session ?? null);
    }

    initializeSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Verify admin only when the authenticated user changes.
  // Token refreshes for the same user will NOT trigger this effect.
  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      setAuthLoading(true);
      setAuthError(null);

      if (!userId) {
        setIsAdmin(false);
        setAdminRole(null);
        setAuthLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setAuthError(error.message);
        setIsAdmin(false);
        setAdminRole(null);
      } else {
        setAdminRole(data?.role ?? null);
        setIsAdmin(data?.role === "admin");
      }

      setAuthLoading(false);
    }

    verifyAdmin();

    return () => {
      active = false;
    };
  }, [userId]);

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    const { data: adminData, error: adminError } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError) {
      await supabase.auth.signOut();
      throw adminError;
    }

    if (adminData?.role !== "admin") {
      await supabase.auth.signOut();
      throw new Error("This account does not have administrator access.");
    }

    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  }

  const value = {
    session,
    user,
    isAdmin,
    adminRole,
    authLoading,
    authError,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
