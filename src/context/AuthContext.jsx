import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "@/context/auth-context";
import { authClient } from "@/lib/auth";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState(null);

  const refreshSession = useCallback(async () => {
    if (!authClient) {
      setSession(null);
      setUser(null);
      setAuthError("Set VITE_NEON_AUTH_URL in the frontend environment to enable sign-in.");
      setLoading(false);
      return;
    }

    try {
      const result = await authClient.getSession();
      if (result.error) throw result.error;

      const nextSession = result.data?.session ?? null;
      setSession(nextSession);
      setUser(result.data?.user ?? nextSession?.user ?? null);
      setAuthError(null);
    } catch (error) {
      setSession(null);
      setUser(null);
      setAuthError(error?.message || "Could not restore your sign-in session.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
    window.addEventListener("focus", refreshSession);
    return () => window.removeEventListener("focus", refreshSession);
  }, [refreshSession]);

  const signInWithGoogle = useCallback(async () => {
    if (!authClient) {
      setAuthError("Set VITE_NEON_AUTH_URL in the frontend environment to enable sign-in.");
      return;
    }

    setIsSigningIn(true);
    setAuthError(null);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });
      if (result.error) throw result.error;
    } catch (error) {
      setAuthError(error?.message || "Google sign-in failed. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!authClient) return;

    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      setSession(null);
      setUser(null);
      setAuthError(null);
    } catch (error) {
      setAuthError(error?.message || "Could not sign out. Please try again.");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        isSigningIn,
        authError,
        refreshSession,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

