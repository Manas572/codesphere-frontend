import { useState } from "react";
import { DoorOpen } from "lucide-react";

export default function JoinRoom({
  selectedAccountId,
  disabled = false,
  onJoin,
}) {
  const [roomCode, setRoomCode] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!selectedAccountId || !code || disabled) return;
    onJoin?.({
      room_code: code,
      cf_account_id: selectedAccountId,
    });
  };

  return (
    <form
      onSubmit={submit}
      className="flex h-full flex-col rounded-2xl border border-white/[0.09] bg-zinc-950/85 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-blue-200">
          <DoorOpen size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white">Join a room</h2>
          <p className="text-sm text-zinc-400">Enter the code shared by the host.</p>
        </div>
      </div>

      <label htmlFor="battle-room-code" className="mt-6 text-sm font-medium text-zinc-300">
        Room code
      </label>
      <input
        id="battle-room-code"
        value={roomCode}
        onChange={(event) =>
          setRoomCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))
        }
        placeholder="e.g. A1B2C3"
        autoComplete="off"
        maxLength={6}
        disabled={disabled}
        className="mt-2 w-full rounded-xl border border-zinc-700 bg-black/60 px-4 py-3 font-mono text-lg uppercase tracking-[0.22em] text-white outline-none placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-zinc-600 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10 disabled:opacity-50"
      />

      <p className="mt-2 text-xs text-zinc-500">Room codes contain six letters or numbers.</p>
      <button
        type="submit"
        disabled={disabled || !selectedAccountId || roomCode.trim().length !== 6}
        className="mt-auto w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:border-cyan-300/40 hover:bg-cyan-300/[0.06] disabled:cursor-not-allowed disabled:opacity-45"
      >
        Join battle
      </button>
    </form>
  );
}
