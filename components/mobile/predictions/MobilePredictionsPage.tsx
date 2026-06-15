"use client";

import { Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { MobileShell } from "../MobileShell";
import { emitSiteToast } from "@/components/ToastHost";
import { buildAgentPredictionQuery } from "@/lib/agentPredictionQuery";
import { predictionRows } from "@/lib/mockData";
import { fetchSiteSnapshot, fetchSourcedSearchPrediction, type AgentChatResponse } from "@/lib/apiClient";
import { mapSourcedSearchToAgentPreview } from "@/lib/sourcedPredictionPreview";
import { MobileFilterPills } from "./MobileFilterPills";
import { MobilePredictionCard } from "./MobilePredictionCard";

export function MobilePredictionsPage() {
  const searchParams = useSearchParams();
  const matchParam = searchParams.get("match");
  const [rows, setRows] = useState(predictionRows);
  const [agentQuery, setAgentQuery] = useState(() => buildAgentPredictionQuery(matchParam));
  const [agentResult, setAgentResult] = useState<AgentChatResponse | null>(null);
  const [isAgentLoading, setIsAgentLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setRows(snapshot.predictionRows);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setAgentQuery(buildAgentPredictionQuery(matchParam));
  }, [matchParam]);

  function handleFilter(scope: "all" | "group") {
    fetchSiteSnapshot()
      .then((snapshot) => {
        const nextRows = scope === "group" ? snapshot.predictionRows.filter((row) => row.matchLabel || row.group) : snapshot.predictionRows;
        setRows(nextRows);
        emitSiteToast(`${nextRows.length} prediction rows loaded.`);
      })
      .catch(() => emitSiteToast("Could not load prediction filter."));
  }

  function handleGeneratePreview() {
    const trimmedQuery = agentQuery.trim();
    if (!trimmedQuery || isAgentLoading) {
      return;
    }

    setIsAgentLoading(true);
    fetchSourcedSearchPrediction(trimmedQuery)
      .then((response) => {
        const preview = mapSourcedSearchToAgentPreview(response);
        setAgentResult(preview);
        if (preview.answer_type === "gpt_search_prediction_unavailable") {
          emitSiteToast("Not enough reliable current sources were found for that request.");
        } else if (preview.locked) {
          emitSiteToast("Free preview generated. Unlock the professional report for the recommendation.");
        } else {
          emitSiteToast("Professional sourced report generated.");
        }
      })
      .catch(() => emitSiteToast("Could not generate the sourced prediction. Please try again."))
      .finally(() => setIsAgentLoading(false));
  }

  const agentPrimaryAction = agentResult?.actions.find((action) => action.href);
  const previewSummary =
    agentResult?.summary && agentResult.summary.length > 180
      ? `${agentResult.summary.slice(0, 177).trimEnd()}...`
      : agentResult?.summary;

  return (
    <MobileShell activeTab="ai" headerAction="filter" headerTitle="AI Predictions">
      <section className="px-[18px] pt-5">
        <div className="rounded-[18px] border border-white/10 bg-white/[0.055] p-4 shadow-[0_18px_44px_rgba(0,0,0,0.22)] backdrop-blur-xl">
          <div className="text-[10px] font-black uppercase tracking-[0.16em] text-[#22D890]">Sourced AI Analyst</div>
          <h2 className="mt-2 text-[19px] font-black leading-tight">Generate a match preview</h2>
          <p className="mt-2 text-[12px] leading-5 text-white/62">
            Ask one current match question. The preview uses current sources and GPT before the full report unlock.
          </p>
          <textarea
            value={agentQuery}
            onChange={(event) => setAgentQuery(event.target.value)}
            className="mt-4 min-h-[94px] w-full resize-none rounded-[14px] border border-white/10 bg-black/20 px-3.5 py-3 text-[13px] font-semibold leading-5 text-white outline-none placeholder:text-white/34 focus:border-[#22D890]/60 focus:ring-4 focus:ring-[#22D890]/10"
            placeholder="Predict Argentina vs Algeria opening World Cup 2026 match using current sources"
          />
          <FeedbackButton
            message="Generating sourced prediction."
            disabled={isAgentLoading}
            onClick={(event) => {
              event.preventDefault();
              handleGeneratePreview();
            }}
            className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-[#16C784] text-[12.5px] font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {isAgentLoading ? "Checking sources..." : "Generate Preview"}
          </FeedbackButton>
          {agentResult ? (
            <article className="mt-4 rounded-[14px] border border-white/10 bg-black/18 p-3.5">
              <h3 className="text-[14px] font-black">{agentResult.title ?? "Sourced prediction preview"}</h3>
              <p className="mt-2 text-[12px] leading-5 text-white/66">{previewSummary ?? "No summary returned."}</p>
              {agentResult.locked ? (
                <div className="mt-3 rounded-[12px] border border-[#3556C7]/30 bg-[#13214A] px-3 py-2 text-[11.5px] font-semibold leading-5 text-[#B9C9FF]">
                  Open the full report for the recommendation, confidence range, and deeper risk notes.
                </div>
              ) : null}
              {agentPrimaryAction ? (
                <a
                  href={agentPrimaryAction.href ?? "/checkout?product=premium-predictions"}
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-[12px] bg-[#22D890] px-4 text-[12px] font-black text-[#03101B]"
                >
                  {agentPrimaryAction.label ?? "Open Full Report"}
                </a>
              ) : null}
              {agentResult.cards.length ? (
                <div className="mt-3 space-y-3">
                  {agentResult.cards.slice(0, 3).map((card) => (
                    <section key={card.title} className="border-t border-white/10 pt-3">
                      <h4 className="text-[12px] font-black text-white/88">{card.title}</h4>
                      {card.body ? <p className="mt-1.5 text-[11.5px] leading-5 text-white/58">{card.body}</p> : null}
                      {card.items.length ? (
                        <dl className="mt-2 space-y-1.5">
                          {card.items.slice(0, 3).map((item) => (
                            <div key={`${card.title}-${item.label}`} className="text-[11.5px] leading-5">
                              <dt className="inline font-black text-white/74">{item.label}: </dt>
                              <dd className="inline text-white/58">{item.value}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}
                    </section>
                  ))}
                </div>
              ) : null}
              {agentResult.sources.length ? (
                <div className="mt-3 border-t border-white/10 pt-3 text-[11px] font-semibold leading-5 text-white/48">
                  Sources: {agentResult.sources.join(", ")}
                </div>
              ) : null}
            </article>
          ) : null}
        </div>

        <div className="mt-1">
          <MobileFilterPills onSelect={handleFilter} />
        </div>

        <div className="mt-4 space-y-4">
          {rows.map((row) => (
            <MobilePredictionCard key={row.matchLabel} row={row} />
          ))}
        </div>
      </section>
    </MobileShell>
  );
}
