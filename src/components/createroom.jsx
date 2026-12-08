import { useState } from "react";
import { Swords } from "lucide-react";

const formats = [
  { value: "sprint", name: "Sprint", detail: "1 problem · 45 minutes" },
  { value: "standard", name: "Standard", detail: "3 problems · 2 hours" },
  { value: "marathon", name: "Marathon", detail: "5 problems · 3 hours" },
];

export default function CreateRoom({
  selectedAccountId,
  disabled = false,
  onCreate,
}) {
  const [contestType, setContestType] = useState("sprint");

  const submit = (event) => {
    event.preventDefault();
    if (!selectedAccountId || disabled) return;
    onCreate?.({
      contest_type: contestType,
      cf_account_id: selectedAccountId,
    });
  };

  return (
    <form
      onSubmit={submit}
      className="flex h-full flex-col rounded-2xl border border-cyan-400/15 bg-zinc-950/85 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
          <Swords size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white">Create a room</h2>
          <p className="text-sm text-zinc-400">Host a contest with your friends.</p>
        </div>
      </div>

      <fieldset className="mt-5 space-y-2" disabled={disabled}>
        <legend className="mb-2 text-sm font-medium text-zinc-300">Contest format</legend>
        {formats.map((format) => (
          <label
            key={format.value}
            className={
              "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition " +
              (contestType === format.value
                ? "border-cyan-400/40 bg-cyan-400/[0.08]"
                : "border-white/[0.08] bg-white/[0.02] hover:border-white/15")
            }
          >
            <input
              type="radio"
              name="contest-type"
              value={format.value}
              checked={contestType === format.value}
              onChange={() => setContestType(format.value)}
              className="accent-cyan-300"
            />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
              <span className="font-medium text-zinc-100">{format.name}</span>
              <span className="text-right text-xs text-zinc-500">{format.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <button
        type="submit"
        disabled={disabled || !selectedAccountId}
        className="mt-5 w-full rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Create battle room
      </button>
    </form>
  );
}
