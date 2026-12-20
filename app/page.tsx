"use client";

import { useRef, useState } from "react";

import { experimental_useObject as useObject } from "@ai-sdk/react";

import { PlanSchema } from "@/app/schemas/portfolio";

import type { Plan as Portfolio } from "@/app/schemas/portfolio";

import { PortfolioChart } from "@/components/portfolio-chart";

import { PortfolioSkeleton } from "@/components/portfolio-skeleton";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { PortfolioInsights } from "@/components/portfolio-insights";

import { PortfolioAnalytics } from "@/components/portfolio-analytics";

import { PortfolioAdvisor } from "@/components/portfolio-advisor";

import { PortfolioExplanations } from "@/components/portfolio-explanations";

const examples = [
  "Create a moderate-risk portfolio for $100,000",
  "Build a retirement portfolio for a 35-year-old investor",
  "Generate an aggressive growth portfolio with crypto exposure",
];

type Conversation = {
  id: number;

  prompt: string;

  previousId?: number;
  status: "pending" | "failed" | "cancelled" | "complete";
  message?: string;
  portfolio?: Portfolio;
};

export default function HomePage() {
  const [input, setInput] = useState("");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const activeId = useRef<number | null>(null);
  const nextId = useRef(0);

  function finish(status: Conversation["status"], portfolio?: Portfolio, message?: string) {
    const id = activeId.current;
    if (id === null) return;
    activeId.current = null;
    setConversations(rows => rows.map(row =>
      row.id === id ? { ...row, status, portfolio, message } : row
    ));
  }

  const { submit, isLoading, stop } = useObject({
    api: "/api/chat",
    schema: PlanSchema,
    onFinish({ object, error }) {
      if (error || !object) finish("failed");
      else finish("complete", object);
    },
    onError: error => finish("failed", undefined, error.message.startsWith("Provider credit limit")
      ? "AI provider credit limit reached. Try again later." : undefined),
  });

  function generate(prompt: string, retryId?: number) {
    if (activeId.current !== null || isLoading || !prompt.trim()) return;
    const id = retryId ?? ++nextId.current;
    activeId.current = id;
    const previousId = retryId === undefined
      ? conversations.slice().reverse().find(row => row.portfolio)?.id
      : conversations.find(row => row.id === retryId)?.previousId;
    const previous = conversations.find(row => row.id === previousId);
    const pending: Conversation = { id, prompt, previousId, status: "pending" };
    setConversations(rows => retryId === undefined
      ? [...rows, pending]
      : rows.map(row => row.id === id ? pending : row)
    );
    void submit({
      prompt,
      previous: previous && { prompt: previous.prompt, portfolio: previous.portfolio },
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim() || isLoading || activeId.current !== null) return;
    generate(input.trim());
    setInput("");
  }

  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div>
          <h1 className="text-5xl font-bold">AI Investment Planner</h1>

          <p className="mt-3 text-neutral-400">
            Describe your budget, time horizon and risk preference.
          </p>
        </div>

        <div className="space-y-8">
          {conversations.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
              <h2 className="mb-4 text-xl font-bold">
                Welcome to AI Investment Planner
              </h2>

              <p className="mb-6 text-neutral-400">
                Generate AI-powered investment portfolios, analyze risk, and
                receive personalized financial insights.
              </p>

              <div className="grid gap-3 text-sm">
                {examples.map(example => (
                  <button key={example} type="button"
                    className="rounded-lg border border-neutral-700 p-3 text-left hover:border-emerald-400"
                    onClick={() => setInput(example)}>
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div key={conversation.id} className="space-y-5">
                <div className="flex justify-end">
                  <div className="max-w-[80%] wrap-anywhere rounded-xl bg-neutral-900 px-4 py-3 text-sm">
                    {conversation.prompt}
                  </div>
                </div>

                {conversation.status === "pending" && <PortfolioSkeleton stage="Generating portfolio..." />}
                {(conversation.status === "failed" || conversation.status === "cancelled") && (
                  <div role="status" className="space-y-3 rounded-xl border border-neutral-700 p-4">
                    <p>{conversation.status === "failed"
                      ? conversation.message ?? "Could not verify your portfolio. Retry or specify the ticker and target percentage."
                      : "Generation stopped."}</p>
                    <Button disabled={isLoading} onClick={() => generate(conversation.prompt, conversation.id)}>
                      Retry
                    </Button>
                  </div>
                )}
                {conversation.portfolio && (
                  <div className="space-y-6">
                    <p className="text-sm text-neutral-300">
                      Risk preference: {conversation.portfolio.preferences.risk ?? "Unspecified"}
                      {" / "}Excluded: {conversation.portfolio.preferences.excluded.join(", ") || "None"}
                    </p>
                    <PortfolioChart portfolio={conversation.portfolio} />
                    <PortfolioAnalytics portfolio={conversation.portfolio} />

                    <PortfolioExplanations portfolio={conversation.portfolio} />

                    <PortfolioAdvisor portfolio={conversation.portfolio} />

                    <PortfolioInsights portfolio={conversation.portfolio} />

                    <p className="text-sm text-neutral-400">AI-generated estimates may be inaccurate. Verify holdings and amounts before investing. Returns are not guaranteed.</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="sticky bottom-0 z-20 flex items-center gap-2 border-t border-neutral-800 bg-black py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Input
            maxLength={2000}
            aria-label="Investment request"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Create a moderate risk investment portfolio for $100,000"
            className="h-12 min-w-0 flex-1 border-neutral-700 bg-neutral-900"
          />

          {!isLoading ? (
            <Button type="submit" className="h-12 px-6">
              Generate
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              onClick={() => { stop(); finish("cancelled"); }}
              className="h-12 bg-red-700 px-5 text-white hover:bg-red-600"
            >
              Stop
            </Button>
          )}
        </form>
      </div>
    </main>
  );
}
