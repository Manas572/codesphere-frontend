import { useState } from "react";
import { DoorOpen, Swords, UsersRound } from "lucide-react";

function makeRoomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function DecisionPage({ accounts }) {
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [activeRoom, setActiveRoom] = useState(null);
  const [message, setMessage] = useState("");

  const startRoom = () => {
    if (!selectedAccountId) {
      setMessage("Select the Codeforces account you want to use first.");
      return;
    }
    const code = makeRoomCode();
    setActiveRoom({ code, mode: "created" });
    setMessage("");
  };

  const joinRoom = (event) => {
    event.preventDefault();
    if (!selectedAccountId) {
      setMessage("Select the Codeforces account you want to use first.");
      return;
    }
    const code = roomCode.trim().toUpperCase();
    if (!code) {
      setMessage("Enter a room code to join.");
      return;
    }
    setActiveRoom({ code, mode: "joined" });
    setMessage("");
  };

  return (
    <section className="w-full rounded-2xl border border-amber-500/25 bg-stone-950/85 p-6 shadow-2xl backdrop-blur-md sm:p-8">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
        <Swords size={22} />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-white">Set up your Codeforces battle</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">Choose the account you’ll use, then create a room or join a friend.</p>

      <div className="mt-6 space-y-2">
        <label htmlFor="cf-account" className="block text-sm font-medium text-zinc-300">Codeforces account</label>
        <select
          id="cf-account"
          value={selectedAccountId}
          onChange={(event) => setSelectedAccountId(event.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="" disabled>Select an account</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>{account.display_handle} (@{account.handle})</option>
          ))}
        </select>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-5">
          <div className="flex items-center gap-2 text-white"><UsersRound size={18} className="text-blue-300" /><h2 className="font-semibold">Create a room</h2></div>
          <p className="mt-2 text-sm text-zinc-400">Start a room and share its code with your opponent.</p>
          <button type="button" onClick={startRoom} className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500">
            Create room
          </button>
        </div>
        <form onSubmit={joinRoom} className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-5">
          <div className="flex items-center gap-2 text-white"><DoorOpen size={18} className="text-blue-300" /><h2 className="font-semibold">Join a room</h2></div>
          <label htmlFor="room-code" className="mt-2 block text-sm text-zinc-400">Room code</label>
          <input id="room-code" value={roomCode} onChange={(event) => setRoomCode(event.target.value)} placeholder="e.g. A1B2C3" className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm uppercase text-white outline-none placeholder:text-zinc-600 focus:border-blue-500" />
          <button type="submit" className="mt-4 w-full rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800">Join room</button>
        </form>
      </div>

      {message && <p role="alert" className="mt-4 rounded-lg border border-red-900 bg-red-950/40 px-3 py-2 text-sm text-red-300">{message}</p>}
      {activeRoom && (
        <div role="status" className="mt-5 rounded-xl border border-emerald-800 bg-emerald-950/40 p-4 text-sm text-emerald-200">
          <p>{activeRoom.mode === "created" ? "Room created" : "Room code entered"}: <span className="font-mono font-semibold tracking-widest">{activeRoom.code}</span></p>
          <p className="mt-1 text-emerald-300/80">Room matchmaking is not connected to a backend yet.</p>
        </div>
      )}
    </section>
  );
}
