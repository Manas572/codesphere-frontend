import { useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import api from "@/lib/api";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data?.message === "string") return data.message;
  if (typeof data?.detail === "string") return data.detail;
  if (error.response?.status === 401 || error.response?.status === 403) {
    return "Sign in before verifying your Codeforces handle.";
  }
  return error.message || "Could not reach the verification service.";
}

export default function Verify({ onVerified }) {
  const [handle, setHandle] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");

  const beginVerification = async (event) => {
    event.preventDefault();
    const cleanedHandle = handle.trim();
    if (!cleanedHandle) {
      setError("Enter your Codeforces handle first.");
      return;
    }

    setError("");
    setVerified(false);
    setChallenge(null);
    setIsLoadingChallenge(true);
    try {
      const response = await api.get("/api/cf/genverq", {
        suppressGlobalServerError: true,
      });
      const problem = response.data?.["900"];
      if (!problem?.contestId || !problem?.index) {
        throw new Error("No verification challenge is available right now.");
      }
      setChallenge(problem);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoadingChallenge(false);
    }
  };

  const verifyHandle = async () => {
    if (!challenge || !handle.trim() || isVerifying) return;

    setError("");
    setIsVerifying(true);
    try {
      const response = await api.post(
        "/api/cf/verifyce",
        { contestId: challenge.contestId, index: challenge.index },
        {
          params: { userinfo: handle.trim() },
          suppressGlobalServerError: true,
        },
      );
      const wasVerified = Boolean(response.data?.verified);
      setVerified(wasVerified);
      setError(response.data?.message || "Handle verified and saved.");
      if (wasVerified) await onVerified?.();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <section className="w-full rounded-2xl border border-amber-500/25 bg-stone-950/85 p-6 shadow-2xl backdrop-blur-md sm:p-8">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
        <ShieldCheck size={22} />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-white">Verify your Codeforces handle</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
        We’ll give you a problem and check your latest submission to confirm you control the handle.
      </p>

      <form onSubmit={beginVerification} className="mt-6 space-y-3">
        <label htmlFor="cf-handle" className="block text-sm font-medium text-zinc-300">
          Codeforces handle
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="cf-handle"
            type="text"
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="e.g. tourist"
            autoComplete="off"
            disabled={Boolean(challenge) || isLoadingChallenge}
            className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
          />
          {!challenge && (
            <button
              type="submit"
              disabled={isLoadingChallenge || !handle.trim()}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoadingChallenge ? "Loading problem…" : "Continue"}
            </button>
          )}
        </div>
      </form>

      {challenge && (
        <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">Verification challenge</p>
          <h2 className="mt-2 text-lg font-semibold text-white">
            {challenge.name || `Problem ${challenge.contestId}${challenge.index}`}
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Submit a compilation error for this problem from <span className="font-medium text-zinc-200">@{handle.trim()}</span>, then verify below.
          </p>
          <a
            href={`https://codeforces.com/problemset/problem/${challenge.contestId}/${challenge.index}`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Open problem <ExternalLink size={15} />
          </a>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={verifyHandle}
              disabled={isVerifying || verified}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verified ? "Verified" : isVerifying ? "Checking Codeforces…" : "Verify submission"}
            </button>
            {!verified && (
              <button
                type="button"
                onClick={() => {
                  setChallenge(null);
                  setError("");
                }}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
              >
                Change handle
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <p
          role={verified ? "status" : "alert"}
          className={`mt-4 rounded-lg border px-3 py-2 text-sm ${verified ? "border-emerald-800 bg-emerald-950/40 text-emerald-300" : "border-red-900 bg-red-950/40 text-red-300"}`}
        >
          {error}
        </p>
      )}
    </section>
  );
}
