import type { Portfolio } from "@/app/schemas/portfolio";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
  portfolio: Portfolio;
}

export function PortfolioAnalytics({ portfolio }: Props) {
  const largest = portfolio.assets.reduce((a, b) => a.percentage >= b.percentage ? a : b);

  const riskLabel =
    portfolio.riskScore <= 3
      ? "Conservative"
      : portfolio.riskScore <= 7
        ? "Balanced"
        : "Aggressive";

  const cryptoExposure = portfolio.assets
    .filter(asset => asset.assetClass === "CRYPTO")
    .reduce((sum, asset) => sum + asset.percentage, 0);

  const warnings: string[] = [];

  if (cryptoExposure > 15) {
    warnings.push("Crypto allocation exceeds 15%.");
  }

  if (portfolio.diversificationScore < 5) {
    warnings.push("Portfolio diversification is relatively low.");
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 to-black">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold text-neutral-400">
            Largest Holding
          </h3>

          <p className="mt-2 text-5xl font-bold text-emerald-400">
            {largest.percentage}%
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            {largest.ticker} of total portfolio
          </p>
        </CardContent>
      </Card>

      <Card className="border border-red-500/30 bg-neutral-900">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold text-neutral-400">
            Risk Classification
          </h3>

          <p className="mt-2 text-3xl font-bold text-red-400">{riskLabel}</p>

          <div className="mt-2 text-sm text-neutral-400">
            AI-assessed portfolio risk profile
          </div>
        </CardContent>
      </Card>

      {warnings.length > 0 && (
        <Card className="md:col-span-full border border-orange-500/30 bg-neutral-900">
          <CardContent className="p-6">
            <h3 className="mb-5 text-xl font-bold text-orange-400">
              ⚠ Warnings
            </h3>

            <ul className="space-y-3">
              {warnings.map((warning, index) => (
                <li
                  key={index}
                  className="rounded-xl border border-orange-500/20 bg-black/40 p-4 text-neutral-300"
                >
                  {warning}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
