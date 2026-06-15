import type { Metadata } from "next";
import { Suspense } from "react";

import { AIPredictionsPage } from "@/components/ai-predictions/AIPredictionsPage";
import { MobilePredictionsPage } from "@/components/mobile/predictions/MobilePredictionsPage";

export const metadata: Metadata = {
  title: "AI Predictions",
  description: "Generate sourced World Cup match prediction previews with GPT and current football sources.",
};

export default function AIPredictionsRoute() {
  return (
    <Suspense fallback={null}>
      <MobilePredictionsPage />
      <div className="hidden md:block">
        <AIPredictionsPage />
      </div>
    </Suspense>
  );
}
