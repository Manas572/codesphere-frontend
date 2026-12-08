import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Swords, Wifi, WifiOff } from "lucide-react";
import api from "@/lib/api";
import { createBattleSocket, sendBattleAction } from "@/lib/wsapi";
import { Navbar } from "@/components/Navbar";
import BattleRoom from "@/components/Battle2";
import { ConnectionBadge } from "@/components/Battle3";
import { useAuth } from "@/context/useAuth";
import Verify from "@/components/Verify";
import CreateRoom from "@/components/createroom";
import JoinRoom from "@/components/joinroom";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data?.message === "string") return data.message;
  if (typeof data?.detail === "string") return data.detail;
  if (error.response?.status === 401 || error.response?.status === 403) {
    return "Sign in to load your linked Codeforces accounts.";
  }
  return error.message || "Could not load your Codeforces accounts.";
}

export default function Battle() {
  const { user, loading: authLoading, isSigningIn, signInWithGoogle } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);
  const [error, setError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [connectionAttempt, setConnectionAttempt] = useState(0);
  const [room, setRoom] = useState(null);
  const [isRoomCreator, setIsRoomCreator] = useState(false);
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const socketRef = useRef(null);
  const roomRef = useRef(room);
  const selectedAccountIdRef = useRef(selectedAccountId);
  const pendingActionRef = useRef(null);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    selectedAccountIdRef.current = selectedAccountId;
  }, [selectedAccountId]);

  const loadAccounts = useCallback(async () => {
    if (!user?.id) {
      setAccounts([]);
      return;
    }

    setIsLoadingAccounts(true);
    setError("");
    try {
      const response = await api.get("/cflist/", {
        params: { user_id: user.id },
        suppressGlobalServerError: true,
      });
      const rows = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      setAccounts(rows);
      setSelectedAccountId((current) =>
        rows.some((account) => String(account.id) === current)
          ? current
          : rows[0]
            ? String(rows[0].id)
            : "",
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoadingAccounts(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!authLoading && user?.id) void loadAccounts();
    if (!user?.id) {
      setAccounts([]);
      setSelectedAccountId("");
    }
  }, [authLoading, loadAccounts, user?.id]);

  useEffect(() => {
    if (authLoading || !user?.id) return undefined;

    let cancelled = false;
    let socket;
    let closingForCleanup = false;
    setConnectionStatus("connecting");

    const handleMessage = (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      switch (message.type) {
        case "connection.ready":
          setConnectionStatus("connected");
          setError("");
          if (roomRef.current?.room_code && selectedAccountIdRef.current) {
            pendingActionRef.current = "join";
            try {
              sendBattleAction(socketRef.current, "room.join", {
                room_code: roomRef.current.room_code,
                cf_account_id: selectedAccountIdRef.current,
              });
            } catch (sendError) {
              pendingActionRef.current = null;
              setError(sendError.message || "Could not reconnect to the room.");
            }
          }
          break;
        case "room_created":
          pendingActionRef.current = null;
          setIsRoomCreator(true);
          setNotice({ kind: "success", text: "Room created. Share the code with your opponent." });
          break;
        case "room_state": {
          const state = { ...message };
          delete state.type;
          state.leaderboard = state.leaderboard || [];
          roomRef.current = state;
          setRoom(state);
          setIsRoomCreator((current) => current || pendingActionRef.current === "create");
          pendingActionRef.current = null;
          setNotice(null);
          break;
        }
        case "participant_joined":
          setRoom((current) => {
            if (!current) return current;
            const participants = current.participants || [];
            const existing = participants.some(
              (participant) => String(participant.user_id) === String(message.user_id),
            );
            return {
              ...current,
              participants: existing
                ? participants.map((participant) =>
                    String(participant.user_id) === String(message.user_id)
                      ? { ...participant, username: message.username, online: true }
                      : participant,
                  )
                : [...participants, { ...message, online: true, left_at: null }],
            };
          });
          break;
        case "participant_left":
          setRoom((current) => current && ({
            ...current,
            participants: (current.participants || []).map((participant) =>
              String(participant.user_id) === String(message.user_id)
                ? { ...participant, username: message.username || participant.username, online: false }
                : participant,
            ),
          }));
          break;
        case "contest_started":
          setRoom((current) => current && ({
            ...current,
            status: "running",
            contest_type: message.contest_type,
            duration_seconds: message.duration_seconds,
            started_at: message.started_at,
            ends_at: message.ends_at,
            questions: message.questions || [],
          }));
          setNotice({ kind: "success", text: "The contest is live. Good luck!" });
          break;
        case "contest_finished":
          setRoom((current) => current && ({ ...current, status: "finished", ends_at: message.ends_at }));
          setNotice({ kind: "success", text: "Time is up. Here are the final standings." });
          break;
        case "chat_message":
          setMessages((current) => [
            ...current.slice(-79),
            {
              id: `${message.sent_at}-${message.user_id}-${message.message}`,
              ...message,
            },
          ]);
          break;
        case "submission_accepted":
          setRoom((current) => current && ({ ...current, leaderboard: message.leaderboard || current.leaderboard }));
          setNotice({ kind: "success", text: `${message.username} solved a problem and earned ${message.score} points.` });
          break;
        case "submission_rejected":
          setNotice({ kind: "error", text: message.message || "No accepted submission was found yet." });
          break;
        case "submission_already_counted":
          setNotice({ kind: "success", text: "That solve is already on the leaderboard." });
          break;
        case "room_left":
          pendingActionRef.current = null;
          roomRef.current = null;
          setRoom(null);
          setMessages([]);
          setNotice(null);
          setIsRoomCreator(false);
          setError("");
          break;
        case "error":
          pendingActionRef.current = null;
          setError(message.message || "The battle server could not complete that action.");
          break;
        default:
          break;
      }
    };

    void (async () => {
      try {
        socket = await createBattleSocket();
        if (cancelled) {
          socket.close();
          return;
        }
        socketRef.current = socket;
        socket.addEventListener("message", handleMessage);
        socket.addEventListener("open", () => {
          if (!cancelled) setConnectionStatus("connected");
        });
        socket.addEventListener("close", (event) => {
          if (cancelled || closingForCleanup) return;
          setConnectionStatus("disconnected");
          if (event.code === 4401) {
            setError("Your session could not be authenticated. Sign in again and reconnect.");
          } else if (event.code !== 1000) {
            setError("The battle connection closed. Reconnect to continue.");
          }
        });
        socket.addEventListener("error", () => {
          if (!cancelled) setConnectionStatus("disconnected");
        });
      } catch (socketError) {
        if (!cancelled) {
          setConnectionStatus("disconnected");
          setError(socketError.message || "Could not connect to the battle server.");
        }
      }
    })();

    return () => {
      cancelled = true;
      closingForCleanup = true;
      if (socketRef.current === socket) socketRef.current = null;
      if (socket && socket.readyState < WebSocket.CLOSING) socket.close(1000, "Leaving battle page");
    };
  }, [authLoading, connectionAttempt, user?.id]);

  useEffect(() => {
    if (!room?.ends_at || room.status !== "running") {
      setRemainingSeconds(room?.duration_seconds || 0);
      return undefined;
    }

    const updateCountdown = () => {
      const next = Math.max(0, Math.ceil((new Date(room.ends_at).getTime() - Date.now()) / 1000));
      setRemainingSeconds(next);
    };
    updateCountdown();
    const timerId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timerId);
  }, [room?.duration_seconds, room?.ends_at, room?.status]);

  const sendAction = useCallback((action, payload = {}) => {
    setError("");
    try {
      sendBattleAction(socketRef.current, action, payload);
      return true;
    } catch (sendError) {
      setError(sendError.message || "Could not send that battle action.");
      return false;
    }
  }, []);

  const createRoom = useCallback((payload) => {
    pendingActionRef.current = "create";
    if (!sendAction("room.create", payload)) pendingActionRef.current = null;
  }, [sendAction]);

  const joinRoom = useCallback((payload) => {
    pendingActionRef.current = "join";
    if (!sendAction("room.join", payload)) pendingActionRef.current = null;
  }, [sendAction]);

  const leaveRoom = () => {
    if (!room) return;
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      pendingActionRef.current = "leave";
      if (sendAction("room.leave")) return;
    }
    roomRef.current = null;
    setRoom(null);
    setMessages([]);
    setIsRoomCreator(false);
    setNotice(null);
    pendingActionRef.current = null;
  };

  const startContest = () => sendAction("room.start");

  const verifySubmission = (questionId) => {
    setNotice({ kind: "info", text: "Checking your recent Codeforces submissions…" });
    sendAction("submission.verify", { question_id: questionId });
  };

  const sendChat = (event) => {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message) return;
    if (sendAction("chat.send", { message })) setChatInput("");
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(room.room_code);
      setNotice({ kind: "success", text: "Room code copied to clipboard." });
    } catch {
      setNotice({ kind: "error", text: "Could not copy the code. Select it and copy manually." });
    }
  };

  const isConnected = connectionStatus === "connected";

  return (
    <div
      className="relative min-h-screen w-full bg-cover bg-center bg-no-repeat text-zinc-100"
      style={{ backgroundImage: "url('/wallpaperflare.com_wallpaper.jpg')" }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
      <div className="relative z-10">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {authLoading ? (
            <section className="rounded-2xl border border-cyan-400/15 bg-zinc-950/85 p-7 text-sm text-zinc-400 shadow-2xl backdrop-blur-md">
              Checking your sign-in…
            </section>
          ) : !user ? (
            <section className="mx-auto max-w-2xl rounded-2xl border border-cyan-400/15 bg-zinc-950/85 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
                <Swords size={22} aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">Challenge a friend</h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">Sign in and link a Codeforces account to create or join a live contest room.</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={isSigningIn}
                className="mt-6 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningIn ? "Opening Google…" : "Sign in to continue"}
              </button>
            </section>
          ) : isLoadingAccounts ? (
            <section className="rounded-2xl border border-cyan-400/15 bg-zinc-950/85 p-7 text-sm text-zinc-400 shadow-2xl backdrop-blur-md">
              Loading your Codeforces accounts…
            </section>
          ) : accounts.length === 0 ? (
            error ? (
              <section className="rounded-2xl border border-red-900/70 bg-zinc-950/90 p-6 shadow-2xl backdrop-blur-md sm:p-8">
                <h1 className="text-xl font-semibold text-white">Could not load your Codeforces accounts</h1>
                <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>
                <button type="button" onClick={() => void loadAccounts()} className="mt-5 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-zinc-200 transition hover:bg-white/5">
                  Try again
                </button>
              </section>
            ) : (
              <Verify onVerified={loadAccounts} />
            )
          ) : room ? (
            <BattleRoom
              room={room}
              isCreator={isRoomCreator}
              isConnected={isConnected}
              connectionStatus={connectionStatus}
              remainingSeconds={remainingSeconds}
              messages={messages}
              notice={notice}
              error={error}
              chatInput={chatInput}
              onChatInput={setChatInput}
              onChatSubmit={sendChat}
              onLeave={leaveRoom}
              onCopyCode={copyRoomCode}
              onStart={startContest}
              onVerify={verifySubmission}
              onReconnect={() => setConnectionAttempt((attempt) => attempt + 1)}
            />
          ) : (
            <>
              <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200/80">Codeforces multiplayer</p>
                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Set up your battle</h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                    Create a room and invite your friends, or enter a room code to join their contest.
                  </p>
                </div>
                <ConnectionBadge
                  status={connectionStatus}
                  onReconnect={() => setConnectionAttempt((attempt) => attempt + 1)}
                />
              </div>

              {error && (
                <p role="alert" className="mb-5 rounded-xl border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                  {error}
                </p>
              )}

              <section className="mb-5 rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-6">
                <label htmlFor="battle-account" className="block text-sm font-medium text-zinc-200">Codeforces account</label>
                <p className="mt-1 text-xs text-zinc-500">This account will be used to track accepted solves during the contest.</p>
                <select
                  id="battle-account"
                  value={selectedAccountId}
                  onChange={(event) => setSelectedAccountId(event.target.value)}
                  className="mt-3 w-full max-w-xl rounded-xl border border-zinc-700 bg-black/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10"
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={String(account.id)}>
                      {account.display_handle || account.handle} (@{account.handle})
                    </option>
                  ))}
                </select>
              </section>

              <div className="grid gap-4 md:grid-cols-2">
                <CreateRoom selectedAccountId={selectedAccountId} disabled={!isConnected} onCreate={createRoom} />
                <JoinRoom selectedAccountId={selectedAccountId} disabled={!isConnected} onJoin={joinRoom} />
              </div>
              <p className="mt-4 text-center text-xs text-zinc-500">Rooms support up to 10 participants. The host starts the contest once at least two players are connected.</p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

