import ProgressBar from "./Pro";

export function TagDashboard({
  tag_stats,
  total_solved = 0,
  total_accepted_submissions = 0,
  total_attempted_submissions = 0,
}) {
  const overallAccuracy = total_attempted_submissions > 0
    ? Math.round((total_accepted_submissions / total_attempted_submissions) * 100)
    : 0;

  return (
    <div className="rounded-xl border border-zinc-800 bg-black p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Topic Mastery</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Problem solves and submission accuracy by tag.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <SummaryCard label="Solved problems" value={total_solved} />
          <SummaryCard label="Total submissions" value={total_attempted_submissions} />
          <SummaryCard label="Accuracy" value={`${overallAccuracy}%`} />
        </div>
      </div>

      {!Object.keys(tag_stats || {}).length ? (
        <p className="py-8 text-center text-sm text-zinc-400">No tag data available.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2 xl:gap-x-10">
          {Object.entries(tag_stats).map(([tagName, data]) => (
            <ProgressBar
              key={tagName}
              topic={tagName}
              solved={data.solved}
              attempted={data.attempted}
              submissions={data.submissions}
              acceptedSubmissions={data.accepted_submissions}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="min-w-24 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
