import { ArrowLeft, Check, Clock3, Copy, ExternalLink, Medal, Users } from "lucide-react";
import { ChatPanel, ConnectionBadge } from "@/components/Battle3";

function formatDuration(seconds) {
  const safeSeconds = Math.max(0, seconds || 0);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainder = safeSeconds % 60;
  return [hours, minutes, remainder].map((value) => String(value).padStart(2, "0")).join(":");
}

function getParticipantName(participant) {
  return participant.username || "Codeforces user";
}

function BattleRoom({
  room,
  isCreator,
  isConnected,
  connectionStatus,
  remainingSeconds,
  messages,
  notice,
  error,
  chatInput,
  onChatInput,
  onChatSubmit,
  onLeave,
  onCopyCode,
  onStart,
  onVerify,
  onReconnect,
}) {
  const participants = room.participants || [];
  const onlineCount = participants.filter((participant) => participant.online).length;
  const waiting = room.status === "waiting";
  const running = room.status === "running";
  const leaderboard = room.leaderboard || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-cyan-400/15 bg-zinc-950/90 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onLeave} aria-label="Leave room" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-300 transition hover:border-white/20 hover:bg-white/5">
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/75">{waiting ? "Waiting room" : running ? "Contest in progress" : "Contest results"}</p>
            <h1 className="mt-1 truncate text-xl font-semibold text-white sm:text-2xl">Room {room.room_code}</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-zinc-300">
            <Users size={14} className="text-cyan-200" /> {onlineCount} online
          </span>
          <button type="button" onClick={onCopyCode} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/5">
            <Copy size={14} /> Copy code
          </button>
          {!isConnected && <ConnectionBadge status={connectionStatus} onReconnect={onReconnect} />}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-200">{error}</p>
      )}

      {notice && (
        <p role={notice.kind === "error" ? "alert" : "status"} className={
          "rounded-xl border px-4 py-3 text-sm " +
          (notice.kind === "error"
            ? "border-red-900/70 bg-red-950/50 text-red-200"
            : notice.kind === "success"
              ? "border-emerald-900/70 bg-emerald-950/40 text-emerald-200"
              : "border-cyan-900/70 bg-cyan-950/40 text-cyan-100")
        }>
          {notice.text}
        </p>
      )}

      {waiting ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
          <section className="rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Players in this room</h2>
                <p className="mt-1 text-sm text-zinc-500">Share the room code and wait for at least one opponent.</p>
              </div>
              {isCreator && <span className="w-fit rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-100">Host</span>}
            </div>
            <ul className="mt-5 space-y-2">
              {participants.map((participant) => (
                <li key={participant.user_id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-300/10 text-sm font-semibold text-cyan-100">
                    {getParticipantName(participant).slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-200">{getParticipantName(participant)}</span>
                  <span className={"flex items-center gap-1.5 text-xs " + (participant.online ? "text-emerald-300" : "text-zinc-500")}>
                    <span className={"h-1.5 w-1.5 rounded-full " + (participant.online ? "bg-emerald-300" : "bg-zinc-600")} />
                    {participant.online ? "Ready" : "Offline"}
                  </span>
                </li>
              ))}
              {participants.length === 0 && <li className="py-8 text-center text-sm text-zinc-500">Waiting for the room state…</li>}
            </ul>
          </section>

          <section className="rounded-2xl border border-cyan-400/15 bg-zinc-950/85 p-5 shadow-xl backdrop-blur-md sm:p-6">
            <div className="flex items-center gap-2 text-cyan-100"><Clock3 size={17} /><h2 className="font-semibold text-white">Ready when you are</h2></div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {room.contest_type ? `${room.contest_type[0].toUpperCase()}${room.contest_type.slice(1)} format · ${formatDuration(room.duration_seconds)}` : "The host is setting up the contest."}
            </p>
            {isCreator ? (
              <button type="button" onClick={onStart} disabled={!isConnected || onlineCount < 2} className="mt-6 w-full rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45">
                {onlineCount < 2 ? "Waiting for an opponent" : "Start contest"}
              </button>
            ) : (
              <p className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">The host will start the contest when everyone is ready.</p>
            )}
            <p className="mt-3 text-center text-xs text-zinc-600">Up to 10 players can join before the contest starts.</p>
          </section>
        </div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl backdrop-blur-md sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Contest problems</h2>
                  <p className="mt-1 text-sm text-zinc-500">Solve a problem on Codeforces, then verify your accepted submission.</p>
                </div>
                {running && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-amber-100">
                    <Clock3 size={17} /> {formatDuration(remainingSeconds)}
                  </div>
                )}
                {!running && <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">Finished</span>}
              </div>
              <div className="mt-5 space-y-3">
                {(room.questions || []).map((question) => (
                  <article key={question.question_id} className="rounded-xl border border-white/[0.08] bg-black/35 p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-200">Problem {question.position} <span className="text-zinc-600">·</span> {question.rating || "Unrated"}</p>
                        <h3 className="mt-1 font-medium leading-snug text-zinc-100">{question.name}</h3>
                        {question.tags?.length > 0 && <p className="mt-2 text-xs text-zinc-500">{question.tags.join(" · ")}</p>}
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <a href={question.url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/5">
                          Open <ExternalLink size={13} />
                        </a>
                        {running && (
                          <button type="button" onClick={() => onVerify(question.question_id)} disabled={!isConnected} className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-3 text-xs font-semibold text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45">
                            <Check size={14} /> Verify solve
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
                {(room.questions || []).length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-zinc-500">Questions will appear here when the host starts the contest.</p>}
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl backdrop-blur-md sm:p-6">
              <div className="flex items-center gap-2"><Medal size={18} className="text-amber-200" /><h2 className="text-lg font-semibold text-white">Leaderboard</h2></div>
              {leaderboard.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[440px] text-left text-sm">
                    <thead className="text-xs uppercase tracking-wider text-zinc-500"><tr><th className="pb-3 pr-3 font-medium">Rank</th><th className="pb-3 pr-3 font-medium">Player</th><th className="pb-3 pr-3 font-medium">Solved</th><th className="pb-3 pr-3 font-medium">Score</th><th className="pb-3 font-medium">Penalty</th></tr></thead>
                    <tbody className="divide-y divide-white/[0.07]">
                      {leaderboard.map((entry, index) => (
                        <tr key={entry.user_id}>
                          <td className="py-3 pr-3 font-mono text-zinc-500">#{index + 1}</td>
                          <td className="max-w-44 truncate py-3 pr-3 font-medium text-zinc-200">{entry.username}</td>
                          <td className="py-3 pr-3 text-zinc-300">{entry.solved}</td>
                          <td className="py-3 pr-3 font-semibold text-cyan-100">{entry.score}</td>
                          <td className="py-3 font-mono text-zinc-400">{formatDuration(entry.time_penalty_seconds)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-zinc-500">No solves recorded yet. The leaderboard updates as players verify accepted submissions.</p>
              )}
            </section>
          </div>

          <ChatPanel messages={messages} value={chatInput} onChange={onChatInput} onSubmit={onChatSubmit} disabled={!isConnected || room.status === "finished"} />
        </div>
      )}

      {waiting && <ChatPanel messages={messages} value={chatInput} onChange={onChatInput} onSubmit={onChatSubmit} disabled={!isConnected} compact />}
    </div>
  );
}


export default BattleRoom;
