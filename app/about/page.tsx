export default function AboutPage() {
  return (
    <div className="prose prose-sm max-w-2xl dark:prose-invert">
      <h1 className="mb-4 text-lg font-semibold">About</h1>

      <div className="space-y-4 text-sm leading-relaxed text-black/70 dark:text-white/70">
        <p>
          World Cup Arena tracks the FIFA World Cup 2026 bracket and simulates the
          matches that haven&apos;t been played yet.
        </p>

        <div>
          <h2 className="mb-1 font-medium text-black dark:text-white">Live data</h2>
          <p>
            Groups, fixtures, and results are fetched from{" "}
            <a href="https://www.football-data.org" className="underline">
              football-data.org
            </a>
            .
          </p>
        </div>

        <div>
          <h2 className="mb-1 font-medium text-black dark:text-white">Leaderboard odds</h2>
          <p>
            Each team is assigned a static Elo rating (snapshotted from{" "}
            <a href="https://www.eloratings.net" className="underline">
              eloratings.net
            </a>{" "}
            in early 2026). The leaderboard runs 10,000 Monte-Carlo simulations of the
            remaining bracket using the standard Elo win-probability formula, with
            knockout draws dampened toward a coin flip to reflect penalty-shootout
            randomness.
          </p>
        </div>

        <div>
          <h2 className="mb-1 font-medium text-black dark:text-white">Bracket simulation</h2>
          <p>
            The &quot;Simulate remaining games&quot; button on the bracket page picks each
            undecided match with Google&apos;s Gemini model, given both teams&apos; Elo
            ratings and group-stage record, and streams back a one-line reason for
            every pick.
          </p>
        </div>

        <p className="text-xs text-black/40 dark:text-white/40">
          Not affiliated with FIFA. Team and competition data via football-data.org.
        </p>
      </div>
    </div>
  );
}
