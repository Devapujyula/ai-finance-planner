import { formatHorizon } from "@/app/schemas/portfolio";
import type { Portfolio } from "@/app/schemas/portfolio";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
  portfolio: Portfolio;
}

export function PortfolioInsights({ portfolio }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="border border-red-500/30 bg-neutral-900">
        <CardContent className="p-5">
          <h3 className="text-sm font-semibold text-neutral-400">Risk Score</h3>

          <p className="mt-2 text-4xl font-bold text-red-400">
            {" "}
            {portfolio.riskScore}/10
          </p>
        </CardContent>
      </Card>

      <Card className="border border-blue-500/30 bg-neutral-900">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-neutral-400">
            Diversification Score
          </h3>

          <p className="mt-2 text-4xl font-bold text-blue-400">
            {portfolio.diversificationScore}/10
          </p>
        </CardContent>
      </Card>

      <Card className="border border-violet-500/30 bg-neutral-900">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-neutral-400">
            Investment Horizon
          </h3>

          <p className="mt-2 text-2xl font-bold text-violet-400">
            {formatHorizon(portfolio.investmentHorizon)}
          </p>
        </CardContent>
      </Card>

      <Card className="border border-yellow-500/30 bg-neutral-900">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-neutral-400">
            Expected Return
          </h3>

          <p className="mt-2 text-2xl font-bold text-yellow-400">
            No verified forecast
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-full border border-amber-500/30 bg-neutral-900">
        <CardContent className="p-6">
          <h3 className="mb-5 text-xl font-bold text-amber-400">
            💡 Investment Recommendations
          </h3>

          <ul className="space-y-2">
            {portfolio.recommendations.map((item, index) => (
              <li
                key={index}
                className="rounded-xl border border-amber-500/20 bg-black/40 p-4 text-neutral-300"
              >
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
