import { z } from "zod";

export const PortfolioAssetSchema = z.object({
  assetName: z.string(),

  ticker: z.string().trim().min(1),

  assetClass: z.enum(["EQUITY", "BOND", "CRYPTO", "CASH", "COMMODITY", "OTHER"]),

  percentage: z.number().min(0).max(100),

  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),

  riskProfile: z.enum(["LOW", "MEDIUM", "HIGH"]),
});

const budget = z.object({
  amount: z.number().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/),
}).nullable();

const preferenceFields = {
  investment: budget,
  risk: z.enum(["Conservative", "Balanced", "Aggressive"]).nullable(),
  horizon: z.string().trim().min(1).max(60).nullable(),
};
const symbols = z.array(z.string().trim().min(1).max(40));
export const Preferences = z.object({ ...preferenceFields, excluded: symbols });
export const Changes = z.object({
  ...preferenceFields, exclude: symbols, allow: symbols,
  reset: z.boolean(),
  targets: z.array(z.object({
    asset: z.string().trim().min(1),
    mode: z.enum(["set", "add", "subtract", "maximum", "minimum"]),
    percentage: z.number().min(0).max(100),
    counterpart: z.string().trim().min(1).nullable(),
  })),
  preserveOthers: z.boolean(),
});

export function mergePreferences(previous: z.infer<typeof Preferences> | undefined,
  change: z.infer<typeof Changes>) {
  const base = change.reset ? undefined : previous;
  const excluded = new Set(base?.excluded.map(x => x.toUpperCase()));
  for (const key of change.allow) excluded.delete(key.toUpperCase());
  for (const key of change.exclude) excluded.add(key.toUpperCase());
  return {
    investment: change.investment ?? base?.investment ?? null,
    risk: change.risk ?? base?.risk ?? null,
    horizon: change.horizon ?? base?.horizon ?? null,
    excluded: Array.from(excluded),
  };
}

export const PortfolioShape = z.object({
  investment: budget,
  portfolioName: z.string(),

  totalAllocation: z.number(),

  reasoning: z.string(),

  riskScore: z.number().min(1).max(10),

  diversificationScore: z.number().min(1).max(10),

  investmentHorizon: z.string(),


  recommendations: z.array(z.string().trim().min(1)).min(3).max(5),

  advisorNotes: z.array(z.string().trim().min(1)).min(3).max(5),

  explanations: z.object({
    riskScore: z.string(),

    allocationStrategy: z.string(),

    investmentHorizon: z.string(),

  }),

  assets: z.array(PortfolioAssetSchema),
});

function safeText(line: string) {
  return !/[0-9%$\u20b9]|\b(today|currently|latest|guaranteed|as of)\b/i.test(line);
}

export function filterCommentary(raw: z.infer<typeof PortfolioShape>) {
  const clean = (line: string) => safeText(line) ? line : "Comment withheld because it could not be verified.";
  return {
    ...raw,
    portfolioName: safeText(raw.portfolioName) ? raw.portfolioName : "Investment portfolio",
    reasoning: clean(raw.reasoning),
    advisorNotes: raw.advisorNotes.map(clean),
    recommendations: raw.recommendations.map(clean),
    explanations: {
      riskScore: clean(raw.explanations.riskScore),
      allocationStrategy: clean(raw.explanations.allocationStrategy),
      investmentHorizon: clean(raw.explanations.investmentHorizon),
    },
  };
}

export const PortfolioSchema = PortfolioShape.refine(
  p => {
    const prose = [p.portfolioName, p.reasoning, ...p.advisorNotes,
      ...p.recommendations, ...Object.values(p.explanations)];
    return prose.every(safeText)
      && !/[%$\u20b9]/.test(p.investmentHorizon)
      && p.assets.every(a => !/[%$\u20b9]/.test(a.assetName + a.ticker));
  },
  { message: "Use qualitative commentary without market quotes or forecasts." },
).refine(
  ({ assets }) => new Set(assets.map(a => a.ticker.toUpperCase())).size === assets.length,
  { message: "Each ticker must be unique." },
).refine(
  ({ assets, totalAllocation }) => {
    const sum = assets.reduce((total, asset) => total + asset.percentage, 0);
    return assets.length > 0 && totalAllocation === 100 && Math.abs(sum - 100) < 1e-8;
  },
  { message: "Asset percentages and declared allocation must both total 100%." },
);

export type Portfolio = z.infer<typeof PortfolioSchema>;

export type PortfolioAsset = z.infer<typeof PortfolioAssetSchema>;

export const PlanSchema = PortfolioSchema.safeExtend({ preferences: Preferences });
export type Plan = z.infer<typeof PlanSchema>;

type Change = z.infer<typeof Changes>;
type Prefs = z.infer<typeof Preferences>;

export function matchesPlan(plan: Portfolio, prefs: Prefs, change: Change, previous?: Portfolio) {
  const before = change.reset ? undefined : previous;
  const budget = prefs.investment;
  if (budget && (plan.investment?.currency !== budget.currency ||
    plan.investment.amount !== budget.amount)) return false;
  if (prefs.horizon && plan.investmentHorizon.toLowerCase() !== prefs.horizon.toLowerCase()) return false;
  const risk = plan.riskScore <= 3 ? "Conservative" : plan.riskScore <= 7 ? "Balanced" : "Aggressive";
  if (prefs.risk && prefs.risk !== risk) return false;

  function includes(asset: PortfolioAsset, name: string) {
    const key = name.toUpperCase();
    return asset.ticker.toUpperCase() === key || asset.assetClass === key ||
      asset.assetName.toUpperCase() === key;
  }
  if (plan.assets.some(a => prefs.excluded.some(key => includes(a, key)))) return false;
  function weight(p: Portfolio | undefined, key: string) {
    return p?.assets.reduce((sum, a) => sum + (includes(a, key) ? a.percentage : 0), 0) ?? 0;
  }
  const epsilon = 1e-8;
  const touched = new Set<string>();
  for (const {asset, percentage, mode, counterpart} of change.targets) {
    touched.add(asset);
    const old = weight(before, asset);
    const actual = weight(plan, asset);
    const expected = mode === "add" ? old + percentage :
      mode === "subtract" ? old - percentage : percentage;
    if (mode === "maximum" ? actual > expected + epsilon :
        mode === "minimum" ? actual < expected - epsilon :
        Math.abs(actual - expected) > epsilon) return false;
    if (counterpart) {
      touched.add(counterpart);
      if (!before || Math.abs(actual - old + weight(plan, counterpart)
        - weight(before, counterpart)) > epsilon) return false;
    }
  }
  if (before && (change.preserveOthers || change.targets.some(t => t.counterpart))) {
    for (const a of [...before.assets, ...plan.assets]) {
      if (![...touched].some(key => includes(a, key)) &&
          Math.abs(weight(before, a.ticker) - weight(plan, a.ticker)) > epsilon) return false;
    }
  }
  return true;
}

export function formatHorizon(value: string) {
  const match = /^P(\d+)([YMWD])$/i.exec(value.trim());
  if (!match) return value;
  const units: Record<string,string> = { Y:"year", M:"month", W:"week", D:"day" };
  return match[1] + " " + units[match[2].toUpperCase()] + (match[1] === "1" ? "" : "s");
}
