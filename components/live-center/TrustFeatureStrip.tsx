import { Brain, DatabaseZap, ShieldCheck, BarChart3 } from "lucide-react";

const features = [
  { icon: DatabaseZap, title: "Current Data", body: "Match context is refreshed through the backend data flow" },
  { icon: Brain, title: "GPT Source Review", body: "Analysis is shown after current sources are checked" },
  { icon: ShieldCheck, title: "Transparent Limits", body: "Unverified recommendations stay locked or pending" },
  { icon: BarChart3, title: "Informational Reports", body: "Reports are research tools, not guaranteed outcomes" },
];

export function TrustFeatureStrip() {
  return (
    <section className="grid gap-4 rounded-[8px] border border-[#E0E7EF] bg-white px-5 py-5 shadow-[0_14px_34px_rgba(15,34,56,0.04)] md:grid-cols-2 xl:grid-cols-4">
      {features.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <div key={feature.title} className={`flex items-start gap-4 ${index > 0 ? "xl:border-l xl:border-[#E0E7EF] xl:pl-8" : ""}`}>
            <Icon className="mt-1 h-8 w-8 shrink-0 text-[#155EEF]" />
            <div>
              <h3 className="text-[14px] font-bold text-[#071522]">{feature.title}</h3>
              <p className="mt-1 text-[12px] leading-[1.45] text-[#64748B]">{feature.body}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
