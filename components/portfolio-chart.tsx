/**
 * This component will:
 * receive structure portfolio data
 * render dynamic pie chart
 * show allocations
 * display risk metadata
 */

"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import { Portfolio } from "@/app/schemas/portfolio";

interface Props {
  portfolio: Portfolio;
}

export function PortfolioChart({ portfolio }: Props) {
  const investment = portfolio.investment;
  const money = investment && new Intl.NumberFormat(
    investment.currency === "INR" ? "en-IN" : "en-US",
    { style: "currency", currency: investment.currency, currencyDisplay: "code" },
  );

  return (
    <Card className="border-neutral-800 bg-neutral-950 text-white">
      <CardContent className="space-y-6 p-6">
        <div>
          <h2 className="text-2xl font-bold">{portfolio.portfolioName}</h2>

          {investment && money && (
            <p className="mt-2 text-emerald-400">Budget: {money.format(investment.amount)}</p>
          )}
          <p className="mt-2 text-sm text-neutral-400">{portfolio.reasoning}</p>
        </div>

        <div className="h-80 w-full min-w-0 sm:h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={portfolio.assets}
                dataKey="percentage"
                nameKey="ticker"
                outerRadius="75%"
              >
                {portfolio.assets.map((asset, index) => (
                  <Cell key={index} fill={asset.color} />
                ))}
              </Pie>

              <Tooltip />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-3">
          {portfolio.assets.map((asset, index) => (
            <div
              key={`${asset.ticker}-${index}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-800 p-4"
            >
              <div>
                <div className="font-medium wrap-anywhere">{asset.assetName}</div>

                <div className="text-sm text-neutral-400">{asset.ticker}</div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {investment && money && (
                  <span>&asymp; {money.format(investment.amount * (asset.percentage / 100))}</span>
                )}
                <Badge variant="secondary">{asset.riskProfile}</Badge>

                <div className="text-lg font-semibold">{asset.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * This component is :
 * PURE PRESENTATION LAYER
 * It:
 * does NOT call AI
 * does NOT fetch data
 * does NOT know backend
 * It ONLY:
 * receives typed data
 * renders UI
 * I separated this because in scalable frontend architecture
 * <PieChart> renders dynamic visualization
 * portfolio.assets.map(...)
 * AI-generated data dynamically creates UI
 * This is Generative UI
 * because:
 * AI determines structure/data
 * UI adapts dynamically
 */
