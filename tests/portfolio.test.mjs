import test from "node:test";
import assert from "node:assert/strict";
import { formatHorizon, filterCommentary, PortfolioSchema, PlanSchema, mergePreferences, matchesPlan } from "../app/schemas/portfolio.ts";

export function sample(weights, totalAllocation = 100) {
  return {
    investment: null, portfolioName: "Example", totalAllocation, reasoning: "Example",
    riskScore: 5, diversificationScore: 5, investmentHorizon: "5 years",
    expectedReturnRange: "Unknown", recommendations: ["A","B","C"],
    advisorNotes: ["D","E","F"],
    explanations: {riskScore:"A", allocationStrategy:"B", investmentHorizon:"C", expectedReturns:"D"},
    assets: weights.map((percentage, index) => ({
      assetClass: "EQUITY", assetName: "Fund " + index, ticker: "F" + index, percentage,
      color: "#112233", riskProfile: "LOW",
    })),
  };
}

for (const [weights, declared, valid] of [
  [[],100,false], [[60],100,false], [[60,60],100,false],
  [[40,60],90,false], [[33.33,33.33,33.34],100,true], [[40,60],100,true],
]) {
  test("weights " + weights + " declared " + declared, () => {
    assert.equal(PortfolioSchema.safeParse(sample(weights, declared)).success, valid);
  });
}

for (const [name, change] of [
  ["duplicate ticker", p => p.assets[1].ticker = "f0"],
  ["bad color", p => p.assets[0].color = "bad"],
  ["unknown exposure", p => p.assets[0].assetClass = "invalid"],
  ["missing notes", p => p.advisorNotes = []],
]) {
  test(name, () => {
    const portfolio = sample([50,50]);
    change(portfolio);
    assert.equal(PortfolioSchema.safeParse(portfolio).success, false);
  });
}

for (const [amount, currency, valid] of [
  [1000000, "INR", true], [-1, "USD", false], [100, "?", false],
]) {
  test("budget " + amount + currency, () => {
    const data = { ...sample([100]), investment: { amount, currency } };
    assert.equal(PortfolioSchema.safeParse(data).success, valid);
  });
}

const empty = { investment:null, risk:null, horizon:null, exclude:[], allow:[],
  targets:[], reset:false, preserveOthers:false };
const prefs = mergePreferences(undefined, { ...empty, risk:"Balanced", horizon:"5 years",
  investment:{amount:10000,currency:"USD"}, exclude:["CASH"] });
function holdings(weights) {
  const plan = sample(weights);
  plan.investment = prefs.investment;
  plan.assets.forEach((a,i) => {
    a.ticker = ["VTI","BND","BTC"][i];
    a.assetClass = ["EQUITY","BOND","CRYPTO"][i];
  });
  return plan;
}
const prior = holdings([60,30,10]);
const transfer = {...empty, targets:[{asset:"BTC",mode:"set",percentage:5,counterpart:"BOND"}]};
for (const [weights, ok] of [[[60,35,5],true],[[65,30,5],false],[[60,30,10],false]]) {
  test("transfer " + weights, () => assert.equal(matchesPlan(holdings(weights),prefs,transfer,prior),ok));
}
test("retain across turns, allow and reset", () => {
  assert.deepEqual(mergePreferences(mergePreferences(prefs,empty),empty),prefs);
  assert.deepEqual(mergePreferences(prefs,{...empty,allow:["cash"]}).excluded,[]);
  assert.equal(mergePreferences(prefs,{...empty,reset:true}).investment,null);
  assert.equal(PlanSchema.safeParse({...prior,preferences:prefs}).success,true);
});
for (const patch of [{excluded:["CRYPTO"]},{excluded:["BTC"]},{risk:"Aggressive"},
  {horizon:"2 years"},{investment:{amount:500,currency:"USD"}}]) {
  test("reject drift "+JSON.stringify(patch),()=>assert.equal(matchesPlan(prior,{...prefs,...patch},empty),false));
}
for (const claim of ["Yield 3.5% as of 2023","Price $20","Currently rising","Forecast 9 percent"]) {
  test("reject "+claim,()=>assert.equal(PortfolioSchema.safeParse({...prior,reasoning:claim}).success,false));
}

test("withhold unsafe commentary while preserving valid allocations",()=>{
  const safe = filterCommentary({...prior, advisorNotes:["Yield 3.5%", "B", "C"]});
  assert.equal(PortfolioSchema.safeParse(safe).success,true);
  assert.deepEqual(safe.assets,prior.assets);
  assert.equal(safe.advisorNotes[0].includes("3.5"),false);
});

test("readable horizon",()=>{
  assert.equal(formatHorizon("P10Y"),"10 years");
  assert.equal(formatHorizon("P1M"),"1 month");
  assert.equal(formatHorizon("5 years"),"5 years");
});
