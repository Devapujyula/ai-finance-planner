import type { Portfolio } from "@/app/schemas/portfolio";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
  portfolio: Portfolio;
}

export function PortfolioExplanations({ portfolio }: Props) {
  return (
    <Card className="border border-violet-500/30 bg-neutral-900">
      <CardContent className="p-6">
        <h3 className="mb-6 text-xl font-bold text-violet-400">
          🔍 AI Explanation Engine
        </h3>

        <div className="space-y-4">
          <div className="rounded-xl border border-violet-500/20 bg-black/40 p-4">
            <h4 className="font-medium">Why This Risk Score?</h4>

            <p className="text-sm text-muted-foreground">
              {portfolio.explanations.riskScore}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-black/40 p-4">
            <h4 className="font-medium">Why This Allocation?</h4>

            <p className="text-sm text-muted-foreground">
              {portfolio.explanations.allocationStrategy}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-black/40 p-4">
            <h4 className="font-medium">Why This Investment Horizon?</h4>

            <p className="text-sm text-muted-foreground">
              {portfolio.explanations.investmentHorizon}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-black/40 p-4">
            <h4 className="font-medium">Market data availability</h4>

            <p className="text-sm text-muted-foreground">
              Live quotes and yields are unavailable. Check current data with the issuer before investing.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
