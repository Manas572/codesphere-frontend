import { useAuth } from "@/context/useAuth";

export function ProtectedRoute({ children }) {
  const { authError, isSigningIn, loading, signInWithGoogle, user } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#060707] text-cyan-100">
        Restoring your session…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#060707] px-6 text-center text-cyan-100">
        <h1 className="text-3xl font-semibold">Sign in to CodeSphere</h1>
        <p className="max-w-lg text-cyan-100/70">
          Continue with Google to use the coding tools and analytics.
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={isSigningIn}
          className="rounded-lg bg-cyan-200 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-100 disabled:opacity-60"
        >
          {isSigningIn ? "Opening Google…" : "Continue with Google"}
        </button>
        {authError && <p role="alert" className="max-w-lg text-sm text-rose-300">{authError}</p>}
      </main>
    );
  }

  return children;
}
