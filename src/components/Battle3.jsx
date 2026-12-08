import { LoaderCircle, MessageCircle, Send, Wifi, WifiOff } from "lucide-react";

function ConnectionBadge({ status, onReconnect }) {
  const connected = status === "connected";
  const connecting = status === "connecting";
  return (
    <div className="flex items-center gap-2 self-start rounded-full border border-white/10 bg-zinc-950/80 px-3 py-2 text-xs sm:self-auto">
      {connecting ? (
        <LoaderCircle size={14} className="animate-spin text-amber-300" aria-hidden="true" />
      ) : connected ? (
        <Wifi size={14} className="text-emerald-300" aria-hidden="true" />
      ) : (
        <WifiOff size={14} className="text-red-300" aria-hidden="true" />
      )}
      <span className={connected ? "text-emerald-200" : connecting ? "text-amber-200" : "text-red-200"}>
        {connecting ? "Connecting to battle server" : connected ? "Battle server connected" : "Disconnected"}
      </span>
      {!connected && !connecting && (
        <button type="button" onClick={onReconnect} className="ml-1 font-semibold text-cyan-200 hover:text-cyan-100">Reconnect</button>
      )}
    </div>
  );
}

function ChatPanel({ messages, value, onChange, onSubmit, disabled, compact = false }) {
  return (
    <section className={(compact ? "" : "xl:sticky xl:top-24 ") + "rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl backdrop-blur-md sm:p-6"}>
      <div className="flex items-center gap-2"><MessageCircle size={17} className="text-cyan-200" /><h2 className="font-semibold text-white">Room chat</h2></div>
      <div className="mt-4 flex max-h-72 min-h-28 flex-col gap-3 overflow-y-auto rounded-xl border border-white/[0.06] bg-black/35 p-3 sm:max-h-[420px]">
        {messages.length === 0 ? (
          <p className="m-auto px-4 py-5 text-center text-sm text-zinc-600">Say hello while you wait for the contest to begin.</p>
        ) : messages.map((message) => (
          <div key={message.id} className="text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <span className="max-w-[75%] truncate font-medium text-cyan-100">{message.username}</span>
              <time className="shrink-0 text-[10px] text-zinc-600" dateTime={message.sent_at}>{new Date(message.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
            </div>
            <p className="mt-0.5 break-words text-zinc-300">{message.message}</p>
          </div>
        ))}
      </div>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="battle-chat-message">Write a chat message</label>
        <input id="battle-chat-message" value={value} onChange={(event) => onChange(event.target.value)} maxLength={500} disabled={disabled} placeholder="Write a message…" className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-cyan-300/60 disabled:opacity-50" />
        <button type="submit" disabled={disabled || !value.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300 text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45"><Send size={16} /></button>
      </form>
      <p className="mt-2 text-right text-[10px] text-zinc-600">Up to 500 characters</p>
    </section>
  );
}

export { ChatPanel, ConnectionBadge };
