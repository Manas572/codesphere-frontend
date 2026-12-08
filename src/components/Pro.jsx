export default function ProgressBar({
  topic,
  solved,
  attempted,
  submissions,
  acceptedSubmissions,
}) {
  const solveRate = attempted > 0 ? Math.round((solved / attempted) * 100) : 0;
  const accuracy = submissions > 0
    ? Math.round((acceptedSubmissions / submissions) * 100)
    : 0;

  const accuracyColor = accuracy < 50
    ? "bg-red-400"
    : accuracy < 75
      ? "bg-yellow-400"
      : "bg-emerald-400";
  let tip = "";

  if (accuracy > 55 && attempted > 30) {
    tip = "Comfortable with it! Try higher rating problems for this tag.";
  } else if (accuracy < 50) {
    tip = "Focus on accuracy. Test edge cases before submitting.";
  } else if (solveRate < 70) {
    tip = "Difficulty finishing. Review the core logic of this topic.";
  }

  return (
    <div className="mb-5 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition-colors hover:border-zinc-700">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <span className="text-sm font-bold uppercase tracking-tight text-zinc-100">
            {topic}
          </span>
          {tip && <p className="mt-1 text-[10px] italic text-zinc-500">{tip}</p>}
        </div>
        <div className="shrink-0 text-right font-mono">
          <p className="text-xs text-zinc-300">
            {solved} / {attempted} solved
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">{submissions} submissions</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          <span>Submission accuracy</span>
          <span>{accuracy}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`${accuracyColor} h-full rounded-full transition-all duration-500`}
            style={{ width: `${accuracy}%` }}
          />
        </div>
        <p className="text-right text-[10px] text-zinc-600">
          {acceptedSubmissions} accepted / {submissions} total
        </p>
      </div>
    </div>
  );
}
