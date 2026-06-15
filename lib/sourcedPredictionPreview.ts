import type { AgentCardResponse, AgentChatResponse, SourcedSearchPredictionResponse } from "@/lib/apiClient";

export const premiumPredictionHref = "/checkout?product=premium-predictions";

function buildCard(title: string, items: Array<{ label: string; value: string }>, body?: string | null): AgentCardResponse {
  return { title, body: body ?? null, items, actions: [] };
}

export function mapSourcedSearchToAgentPreview(response: SourcedSearchPredictionResponse): AgentChatResponse {
  const matchItems = response.match
    ? [
        { label: "Match", value: `${response.match.home_team} vs ${response.match.away_team}` },
        { label: "Competition", value: response.match.competition || "Not stated" },
        { label: "Kickoff", value: response.match.kickoff_time || "Not stated" },
      ]
    : [{ label: "Status", value: response.available ? "No single match identified" : "Not prediction-ready" }];
  const factItems = response.confirmed_facts.length
    ? response.confirmed_facts.map((fact, index) => ({ label: `Fact ${index + 1}`, value: fact }))
    : [{ label: "Fact", value: "No source-backed facts were confirmed." }];
  const limitationItems = response.data_limitations.length
    ? response.data_limitations.map((value, index) => ({ label: `Limitation ${index + 1}`, value }))
    : [];
  const cards = [
    buildCard(response.available ? "Verified match" : "Source check", matchItems),
    buildCard("Confirmed facts", factItems),
    buildCard(response.available ? "Analysis preview" : "Why this is not ready", [], response.analysis || response.unavailable_reason || "No analysis returned."),
  ];

  if (response.available) {
    cards.push(buildCard("Recommendation locked", [{ label: "Recommendation", value: "Locked" }], "Unlock the professional report to see the recommendation, confidence, and risk notes."));
  }
  if (limitationItems.length) {
    cards.push(buildCard("Data limitations", limitationItems));
  }

  return {
    answer_markdown: response.analysis,
    answer_type: response.available ? "gpt_search_preview" : "gpt_search_prediction_unavailable",
    sources: response.sources.map((source) => source.title),
    title: response.available ? "GPT search prediction preview" : "Sourced prediction is unavailable",
    summary: response.analysis || response.unavailable_reason || "GPT search could not verify enough external football information.",
    free_messages_remaining: null,
    report_id: null,
    locked: response.available,
    access_tier: "free_preview",
    cards,
    actions: response.available ? [{ label: "Unlock professional report", href: premiumPredictionHref }] : [],
  };
}
