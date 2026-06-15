import { PageShell, TrustFeatureStrip } from "@/components/secondary/SecondaryLayout";
import type { StaticPageContent } from "@/lib/staticPages";

export function StaticInfoPage({ page }: { page: StaticPageContent }) {
  return (
    <PageShell
      activePath="/about"
      current={page.title}
      title={page.title}
      badge={page.eyebrow}
      subtitle={page.description}
    >
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {page.sections.map((section) => (
          <article key={section.heading} className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
            <h2 className="text-[18px] font-black">{section.heading}</h2>
            <p className="mt-3 text-[13px] leading-6 text-[#667085]">{section.body}</p>
          </article>
        ))}
      </section>
      <TrustFeatureStrip />
    </PageShell>
  );
}
