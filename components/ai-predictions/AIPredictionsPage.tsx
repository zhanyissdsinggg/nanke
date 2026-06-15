"use client";

import { BellPlus, CalendarDays, Download, FileText, Lock, Send, Target, Trophy, Unlock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { ReportPreviewDialog } from "@/components/ReportPreviewDialog";
import { emitSiteToast } from "@/components/ToastHost";
import { addWatchlistItem, fetchAiPredictions, fetchMatchReport, fetchPredictionBoard, fetchSourcedSearchPrediction, getStoredAuthToken, type AgentChatResponse, type MatchReportResponse, type PredictionBoardResponse } from "@/lib/apiClient";
import { buildAgentPredictionQuery, getCurrentNextPath } from "@/lib/agentPredictionQuery";
import { aiPredictionRows, secondaryAssets } from "@/lib/secondary/mockData";
import { mapSourcedSearchToAgentPreview } from "@/lib/sourcedPredictionPreview";
import { UnlockPredictionButton } from "@/components/UnlockPredictionButton";
import { Flag, KpiCard, PageShell, SecondaryButton, TrustFeatureStrip } from "@/components/secondary/SecondaryLayout";

type AiPredictionRow = (typeof aiPredictionRows)[number];
type ModelNote = PredictionBoardResponse["modelNotes"][number];

function AgentPredictionPanel({
  query,
  result,
  isLoading,
  onQueryChange,
  onSubmit,
}: {
  query: string;
  result: AgentChatResponse | null;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const primaryAction = result?.actions.find((action) => action.href);
  const previewSummary =
    result?.summary && result.summary.length > 220 ? `${result.summary.slice(0, 217).trimEnd()}...` : result?.summary;

  return (
    <section className="mt-8 rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-green">Sourced AI Analyst</div>
          <h2 className="mt-2 text-[22px] font-black">Ask for a sourced prediction</h2>
          <p className="mt-2 max-w-[680px] text-[13px] leading-6 text-[#667085]">
            Enter a match question. The analyst uses current web sources and GPT, then shows a free preview before the professional recommendation is unlocked.
          </p>
        </div>
        {result ? (
          <span className="inline-flex h-9 w-fit items-center rounded-full border border-[#E5EAF0] px-3 text-[12px] font-bold text-[#344054]">
            {result.answer_type === "gpt_search_prediction_unavailable" ? "Source check" : result.locked ? "Preview locked" : "Report unlocked"}
          </span>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Example: Predict Argentina vs France with current sources"
          className="min-h-12 rounded-[6px] border border-[#D9E1EA] px-4 text-[14px] font-semibold text-[#071522] outline-none transition placeholder:text-[#98A2B3] focus:border-green focus:ring-4 focus:ring-green/10"
        />
        <FeedbackButton
          message="Generating sourced prediction."
          disabled={isLoading}
          onClick={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[6px] bg-green px-5 text-[13px] font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {isLoading ? "Checking sources..." : "Generate Preview"}
        </FeedbackButton>
      </div>

      {result ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-[7px] border border-[#E5EAF0] bg-[#F8FBFE] p-4">
            <h3 className="text-[16px] font-black">{result.title ?? "Sourced prediction preview"}</h3>
            <p className="mt-2 text-[13px] leading-6 text-[#475467]">{previewSummary ?? "No summary returned."}</p>
            {result.locked ? (
              <div className="mt-4 rounded-[6px] border border-[#DDE7FF] bg-[#F4F7FF] px-3 py-2 text-[12px] font-semibold leading-5 text-[#2947B5]">
                Open the full report for the recommendation, confidence range, and deeper risk notes.
              </div>
            ) : null}
            {primaryAction ? (
              <a
                href={primaryAction.href ?? "/checkout?product=premium-predictions"}
                className="mt-4 inline-flex min-h-10 items-center justify-center rounded-[5px] bg-green px-4 text-[12px] font-black text-white"
              >
                {primaryAction.label}
              </a>
            ) : null}
          </article>
          <div className="grid gap-3">
            {result.cards.slice(0, 3).map((card) => (
              <article key={card.title} className="rounded-[7px] border border-[#E5EAF0] bg-white p-4">
                <h3 className="text-[14px] font-black">{card.title}</h3>
                {card.body ? <p className="mt-2 text-[12px] leading-5 text-[#667085]">{card.body}</p> : null}
                {card.items.length ? (
                  <div className="mt-3 space-y-2">
                    {card.items.slice(0, 4).map((item) => (
                      <div key={`${card.title}-${item.label}`} className="rounded-[5px] bg-[#F8FBFE] px-3 py-2 text-[12px]">
                        <span className="font-black text-[#344054]">{item.label}: </span>
                        <span className="text-[#667085]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
          {result.sources.length ? (
            <div className="lg:col-span-2 rounded-[7px] border border-[#E5EAF0] bg-white px-4 py-3 text-[12px] font-semibold text-[#667085]">
              Sources: {result.sources.join(", ")}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function FeaturedPredictionCard({ onAddWatchlist, onViewReport }: { onAddWatchlist: () => void; onViewReport: () => void }) {
  return (
    <section
      className="mt-8 overflow-hidden rounded-[11px] bg-[#061523] text-white shadow-[0_24px_70px_rgba(3,18,32,0.18)]"
      style={{ backgroundImage: `linear-gradient(180deg,rgba(4,15,27,0.76),rgba(4,15,27,0.96)),url('${secondaryAssets.hero}')`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="px-5 py-6 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr_1fr] lg:items-center">
          <div>
            <span className="rounded-[5px] bg-green/18 px-3 py-2 text-[12px] font-black uppercase text-green">Featured Prediction</span>
            <div className="mt-7 flex items-center gap-5">
              <Flag flagKey="argentina" size={82} />
              <div>
                <div className="text-[38px] font-black leading-none">ARG</div>
                <div className="mt-1 text-[16px] text-white/72">Argentina</div>
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-[13px] font-semibold text-white/82">Today, 8:00 PM Local</div>
            <div className="mt-4 text-[13px] font-bold text-white">Group J</div>
            <div className="my-8 text-[22px] font-black uppercase tracking-[0.02em]">vs</div>
            <div className="text-[14px] text-white/82">Lusail Stadium, Qatar</div>
          </div>
          <div className="flex items-center justify-start gap-5 lg:justify-end">
            <div className="text-right">
              <div className="text-[38px] font-black leading-none">ALG</div>
              <div className="mt-1 text-[16px] text-white/72">Algeria</div>
            </div>
            <Flag flagKey="algeria" size={82} />
          </div>
        </div>

        <div className="mt-7 grid gap-4 border-y border-white/12 py-6 lg:grid-cols-[1fr_1.4fr_0.9fr_0.9fr_0.9fr_0.9fr]">
          <div>
            <div className="text-[12px] font-semibold text-white/70">AI Lean</div>
            <div className="mt-5 text-[26px] font-black text-green">Source check</div>
            <div className="mt-2 text-[13px] font-bold text-green">Pending</div>
          </div>
          <div>
            <div className="text-[12px] font-semibold text-white/70">Win Probability</div>
            <div className="mt-4 grid grid-cols-3 text-center">
              <span>Home <b className="mt-1 block text-[24px] text-green">--</b></span>
              <span>Draw <b className="mt-1 block text-[24px] text-white/82">--</b></span>
              <span>Away <b className="mt-1 block text-[24px] text-[#EF4444]">--</b></span>
            </div>
            <div className="mt-4 grid grid-cols-[34fr_33fr_33fr] gap-1">
              <span className="h-2 rounded-full bg-green" /><span className="h-2 rounded-full bg-white/42" /><span className="h-2 rounded-full bg-[#EF4444]" />
            </div>
          </div>
          {[
            ["Watch Score", "--", "Pending"],
            ["Confidence", "--", "Pending"],
            ["Goal Potential (xG)", "--", "Pending"],
            ["Upset Risk", "Pending", "--"],
          ].map(([label, value, note]) => (
            <div key={label} className="text-center">
              <div className="text-[12px] font-semibold text-white/70">{label}</div>
              <div className={`mt-5 text-[30px] font-black ${value === "Low" ? "text-green" : "text-white"}`}>{value}</div>
              <div className="mt-2 text-[13px] font-bold text-green">{note}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <FeedbackButton
            message="Match report preview loaded."
            onClick={(event) => {
              event.preventDefault();
              onViewReport();
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[5px] bg-green px-10 text-[13px] font-bold text-white"
          >
            <FileText className="h-4 w-4" />View Match Report
          </FeedbackButton>
          <FeedbackButton
            message="Add match to watchlist."
            onClick={(event) => {
              event.preventDefault();
              onAddWatchlist();
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[5px] border border-white/40 px-10 text-[13px] font-bold text-white"
          >
            <BellPlus className="h-4 w-4" />Add to Watchlist
          </FeedbackButton>
        </div>
      </div>
    </section>
  );
}

function PredictionBoard({ rows, onViewFullBoard }: { rows: AiPredictionRow[]; onViewFullBoard: () => void }) {
  return (
    <section className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[20px] font-black">Prediction Board</h2>
        <span className="inline-flex items-center gap-2 text-[12px] font-bold text-green">Live <span className="h-2 w-2 rounded-full bg-green" /></span>
      </div>
      <div className="hidden overflow-hidden rounded-[6px] border border-[#E5EAF0] lg:block">
        <table className="w-full text-left text-[12px]">
          <thead className="bg-[#F8FBFE] text-[#344054]">
            <tr>
              {["Match", "Watch Score", "AI Lean", "Win Probability", "Confidence", "Upset Risk", "Goal Potential (xG)", "Report"].map((head) => (
                <th key={head} className="px-4 py-4 font-bold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const lockedCellClass = row.locked ? "blur-[2.5px] opacity-45 select-none" : "";
              const probabilityValues = row.locked ? ["--", "--", "--"] : row.prob.map((value) => `${value}%`);
              const probabilityColumns = row.locked ? ["1fr", "1fr", "1fr"] : row.prob.map((value) => `${value}fr`);
              const confidenceValue = row.locked || row.confidence <= 0 ? "--" : `${row.confidence}%`;

              return (
              <tr key={row.match} className={`border-t border-[#E5EAF0] ${index === 0 ? "bg-green/[0.055]" : ""} ${row.locked ? "bg-[#FBFCFE]" : ""}`}>
                <td className={`px-4 py-4 ${lockedCellClass}`}>
                  <div className="flex items-center gap-2">
                    <Flag flagKey={row.flags[0] as keyof typeof secondaryAssets.flags} size={22} />
                    <span className="font-bold">{row.match.split(" vs ")[0]}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Flag flagKey={row.flags[1] as keyof typeof secondaryAssets.flags} size={22} />
                    <span className="font-bold">{row.match.split(" vs ")[1]}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-[#667085]">{row.time}</div>
                </td>
                <td className={`px-4 py-4 ${lockedCellClass}`}><span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-[5px] border-green text-[16px] font-black">{row.watch}</span></td>
                <td className={`px-4 py-4 ${lockedCellClass}`}><b>{row.lean}</b><div className="mt-1 text-[11px] text-green">{row.strength}</div></td>
                <td className={`px-4 py-4 ${lockedCellClass}`}>
                  <div className="mb-2 flex justify-between font-bold"><span>{probabilityValues[0]}</span><span>{probabilityValues[1]}</span><span>{probabilityValues[2]}</span></div>
                  <div className="grid grid-cols-[var(--h)_var(--d)_var(--a)] gap-1" style={{ "--h": probabilityColumns[0], "--d": probabilityColumns[1], "--a": probabilityColumns[2] } as CSSProperties}>
                    <span className="h-1.5 rounded-full bg-green" /><span className="h-1.5 rounded-full bg-[#AAB4C0]" /><span className="h-1.5 rounded-full bg-[#EF4444]" />
                  </div>
                </td>
                <td className={`px-4 py-4 ${lockedCellClass}`}><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-[4px] border-green text-[11px] font-bold">{confidenceValue}</span></td>
                <td className={`px-4 py-4 ${lockedCellClass}`}><span className={row.risk === "Low" ? "font-bold text-green" : "font-bold text-[#F59E0B]"}>{row.risk}</span><div>{row.riskPct}</div></td>
                <td className={`px-4 py-4 text-center font-bold ${lockedCellClass}`}>{row.goals}</td>
                <td className="px-4 py-4 text-center">
                  {row.locked ? (
                    <UnlockPredictionButton
                      label={`Unlock prediction for ${row.match}`}
                      className="mx-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D9A441]/45 bg-[#FFF8EA] text-[#D9A441] transition hover:border-[#C08B22] hover:bg-[#FFF1CE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441]/50 focus-visible:ring-offset-2"
                    >
                      <Lock className="h-5 w-5" />
                    </UnlockPredictionButton>
                  ) : (
                    <Unlock className="mx-auto h-5 w-5 text-green" />
                  )}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <article key={row.match} className="relative overflow-hidden rounded-[7px] border border-[#E5EAF0] bg-[#F8FBFE] p-4">
            <div className={row.locked ? "blur-[2.5px] opacity-45 select-none" : ""}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-black">{row.match}</div>
                <div className="mt-1 text-[12px] text-[#667085]">{row.time}</div>
              </div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-[5px] border-green text-[16px] font-black">{row.watch}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
              <b>{row.locked ? "--" : `${row.prob[0]}%`}</b><b>{row.locked ? "--" : `${row.prob[1]}%`}</b><b>{row.locked ? "--" : `${row.prob[2]}%`}</b>
            </div>
            </div>
            {row.locked ? (
              <div className="absolute inset-0 flex items-center justify-center bg-white/24">
                <UnlockPredictionButton
                  label={`Unlock prediction for ${row.match}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/50 bg-white/80 px-4 py-2 text-[12px] font-black text-[#9A6A12] shadow-[0_12px_28px_rgba(15,34,56,0.14)] backdrop-blur-[2px] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441]/50"
                >
                  <Lock className="h-4 w-4" />
                  Unlock Prediction
                </UnlockPredictionButton>
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <FeedbackButton
        message="Full prediction board loaded."
        onClick={(event) => {
          event.preventDefault();
          onViewFullBoard();
        }}
        className="mt-4 h-10 w-full rounded-[5px] border border-[#E5EAF0] text-[13px] font-bold"
      >
        View Full Prediction Board
      </FeedbackButton>
    </section>
  );
}

function ModelNotes({ notes, onViewNote }: { notes: ModelNote[]; onViewNote: (note: ModelNote) => void }) {
  return (
    <section className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <h2 className="text-[20px] font-black">Model Notes</h2>
      <div className="mt-4 space-y-3">
        {notes.map((note) => (
          <div key={note.slug} className="rounded-[7px] border border-[#E5EAF0] bg-[#F8FBFE] p-4">
            <h3 className="text-[14px] font-black">{note.title}</h3>
            <p className="mt-2 text-[12px] leading-[1.55] text-[#667085]">{note.body}</p>
            <FeedbackButton
              message={`${note.title} model note details loaded.`}
              onClick={(event) => {
                event.preventDefault();
                onViewNote(note);
              }}
              className="mt-4 inline-flex min-h-7 items-center text-[12px] font-bold text-green"
            >
              View details →
            </FeedbackButton>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AIPredictionsPage() {
  const searchParams = useSearchParams();
  const matchParam = searchParams.get("match");
  const [rows, setRows] = useState<AiPredictionRow[]>(aiPredictionRows);
  const [modelNotes, setModelNotes] = useState<ModelNote[]>([
    { slug: "form-trend", title: "Form Trend", body: "Recent form context is reviewed only after the source check is complete.", detail: "" },
    { slug: "lineup-sensitivity", title: "Lineup Sensitivity", body: "Lineup impact stays pending until current availability is sourced.", detail: "" },
    { slug: "market-divergence", title: "Market Divergence", body: "Market comparison is shown only when verified source data is available.", detail: "" },
    { slug: "weather-impact", title: "Weather Impact", body: "Weather impact remains pending until venue conditions are verified.", detail: "" },
  ]);
  const [agentQuery, setAgentQuery] = useState(() => buildAgentPredictionQuery(matchParam));
  const [agentResult, setAgentResult] = useState<AgentChatResponse | null>(null);
  const [isAgentLoading, setIsAgentLoading] = useState(false);
  const [reportPreview, setReportPreview] = useState<MatchReportResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchAiPredictions()
      .then((response) => {
        if (!cancelled) {
          setRows(response.rows);
        }
      })
      .catch(() => {
        // Keep the board populated if the API is temporarily offline.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setAgentQuery(buildAgentPredictionQuery(matchParam));
  }, [matchParam]);

  function handleAddWatchlist() {
    if (!getStoredAuthToken()) {
      window.location.assign(`/login?next=${encodeURIComponent(getCurrentNextPath())}`);
      return;
    }

    addWatchlistItem("argentina-vs-algeria", "Argentina vs Algeria")
      .then(() => emitSiteToast("Added to your watchlist."))
      .catch(() => emitSiteToast("Could not update watchlist. Please try again."));
  }

  function handleViewReport() {
    fetchMatchReport("argentina-vs-algeria")
      .then((report) => {
        setReportPreview(report);
        emitSiteToast("Match report preview opened.");
      })
      .catch(() => emitSiteToast("Could not load match report. Please try again."));
  }

  function handleViewFullBoard() {
    fetchPredictionBoard()
      .then((board) => {
        setRows(board.rows);
        setModelNotes(board.modelNotes);
        emitSiteToast(`Full prediction board loaded: ${board.rows.length} matches.`);
      })
      .catch(() => emitSiteToast("Could not load the full prediction board."));
  }

  function handleViewNote(note: ModelNote) {
    emitSiteToast(note.detail || `${note.title} details loaded.`);
  }

  function handleExportPredictions() {
    fetchPredictionBoard()
      .then((board) => {
        const payload = {
          exported_at: new Date().toISOString(),
          rows: board.rows,
          modelNotes: board.modelNotes,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "world-cup-prediction-board.json";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        emitSiteToast(`Prediction export downloaded: ${board.rows.length} matches.`);
      })
      .catch(() => emitSiteToast("Could not export predictions. Please try again."));
  }

  function handleGenerateAgentPrediction() {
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

  return (
    <PageShell activePath="/ai-predictions" current="AI Predictions" title="AI Predictions" badge="Source Check" subtitle="Generate match reads from current sources and GPT review; unavailable signals stay pending." action={<SecondaryButton message="Exporting prediction board." onClick={(event) => { event.preventDefault(); handleExportPredictions(); }}><Download className="h-4 w-4" />Export Predictions</SecondaryButton>}>
      <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={<CalendarDays className="h-7 w-7" />} label="Matches Today" value="5" note="Fixture list preview" />
        <KpiCard icon={<Target className="h-7 w-7" />} label="High Confidence Picks" value="Pending" note="Awaiting sourced GPT checks" />
        <KpiCard icon={<FileText className="h-7 w-7" />} label="Reports Available" value="Pending" note="Unlock after source check" tone="blue" />
        <KpiCard icon={<Trophy className="h-7 w-7" />} label="Model Status" value="Source check" note="Generated on request" tone="purple" />
      </div>
      <FeaturedPredictionCard onAddWatchlist={handleAddWatchlist} onViewReport={handleViewReport} />
      <AgentPredictionPanel
        query={agentQuery}
        result={agentResult}
        isLoading={isAgentLoading}
        onQueryChange={setAgentQuery}
        onSubmit={handleGenerateAgentPrediction}
      />
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_360px]">
        <PredictionBoard rows={rows} onViewFullBoard={handleViewFullBoard} />
        <ModelNotes notes={modelNotes} onViewNote={handleViewNote} />
      </div>
      <section className="mt-8 rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
        <h2 className="text-[20px] font-black">How to read this page</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {["Watch Score|Shown only after the sourced GPT flow has enough current context.", "Win Probability|Hidden until current sources support a generated match read.", "Upset Risk|Displayed as source-checked context, not as a guaranteed outcome."].map((item) => {
            const [title, body] = item.split("|");
            return <div key={title} className="border-[#E5EAF0] md:border-l md:pl-6"><h3 className="font-black">{title}</h3><p className="mt-2 text-[13px] leading-[1.5] text-[#667085]">{body}</p></div>;
          })}
        </div>
      </section>
      <TrustFeatureStrip />
      <ReportPreviewDialog report={reportPreview} onClose={() => setReportPreview(null)} />
    </PageShell>
  );
}
