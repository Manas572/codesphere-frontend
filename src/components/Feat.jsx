export default function Feat() {
  const features = [
    {
      title: "Step-by-Step Python Visualizer",
      subtitle: "Follow Each Execution Step",
      description:
        "Step through a Python program line by line. Inspect the current stack, local and global variables, execution errors, and the output produced so far.",
      image: "https://addyosmani.com/assets/images/vsdraw-linked.png",
      reverse: true,
    },
    {
      title: "Complexity Analysis",
      subtitle: "Time and Space Insights",
      description:
        "Request a time and space complexity breakdown for your Python code, with an explanation to help you understand its performance.",
      image: "https://miro.medium.com/1*q_MJ6WJmEzbcaAT51n27_g.jpeg",
    },
    {
      title: "Code-Aware AI Chat",
      subtitle: "Ask While You Work",
      description:
        "Get coding help in a conversational assistant that receives your current editor code as context. Ask about bugs, refactoring, or implementation ideas.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREqNng83-pRkExD3rqSLvJ-jJxNklXlqQpAzBzhmg10KJZAJi2SFb8BLVa&s=10",
      reverse: true,
    },
    {
      title: "Codeforces Analytics and Coach",
      subtitle: "Your Profile, Submissions, and Contests",
      description:
        "Enter a Codeforces handle to review profile details, submission verdicts, solved problems by rating and tag, and contest performance. Ask the coach for advice based on your stats.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCxm_5wiqJr_wdBptLbZsouTv6ZjvgGUTTjXFAVOt0RhSlJKGeHUMhqwlW&s=10",
    },
    {
      title: "Multiplayer Codeforces Battles",
      subtitle: "Create a Room or Join a Friend",
      description:
        "Create a live contest room or join with a room code. Compete with up to 10 participants, verify accepted solves, follow the leaderboard, and chat in the room.",
      image: "https://algoarena.net/content/blog/best-1v1-coding-battle-sites/cover.webp",
      reverse: true,
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#060707] py-20">
      <div
        aria-hidden="true"
        className="absolute -left-10 top-[300px] h-[250px] w-[250px] rounded-full bg-cyan-400 opacity-40 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="absolute right-5 top-[600px] h-[250px] w-[250px] rounded-full bg-cyan-400 opacity-40 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-4xl font-bold text-white">
            Tools for Coding and Codeforces Practice
          </h2>
          <p className="mx-auto max-w-3xl text-lg text-white/70">
            Write Python, understand your code, review your progress, and compete with friends.
          </p>
        </div>

        <div className="space-y-24">
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`flex flex-col items-center gap-12 lg:flex-row ${
                feature.reverse ? "lg:flex-row-reverse" : ""
              }`}
            >
              <div className="flex-1 space-y-6">
                <div>
                  <span className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
                    {feature.subtitle}
                  </span>
                  <h3 className="mt-2 text-3xl font-bold text-white">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-lg leading-relaxed text-gray-400">
                  {feature.description}
                </p>
              </div>

              <div className="w-full flex-1">
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] shadow-2xl">
                  {feature.image ? (
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
