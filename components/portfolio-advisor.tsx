import type { Portfolio } from "@/app/schemas/portfolio";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
  portfolio: Portfolio;
}

export function PortfolioAdvisor({ portfolio }: Props) {
  return (
    <Card className="border border-cyan-500/30 bg-neutral-900">
      <CardContent className="p-6">
        <h3 className="mb-6 text-xl font-bold text-cyan-400">
          🧠 AI Advisor Notes
        </h3>

        <div className="space-y-3">
          {portfolio.advisorNotes.map((note, index) => (
            <div
              key={index}
              className="rounded-xl border border-cyan-500/20 bg-black/40 p-4 text-neutral-300"
            >
              {note}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
