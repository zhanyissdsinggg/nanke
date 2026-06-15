import { ShieldCheck } from "lucide-react";

function BrandWordmark({ brand }: { brand: string }) {
  if (brand === "Opta") {
    return (
      <div className="flex h-[32px] items-center gap-2.5">
        <span className="inline-block h-[22px] w-[17px] rounded-l-full rounded-r-[3px] border-[5px] border-[#111827]" />
        <div className="flex h-[27px] flex-col justify-center leading-none">
          <div className="text-[18px] font-bold tracking-[-0.04em] text-[#111827]">Opta</div>
          <div className="mt-[1px] text-[4.8px] font-bold uppercase tracking-[0.08em] text-[#111827]">by Stats Perform</div>
        </div>
      </div>
    );
  }

  if (brand === "FIFA") {
    return (
      <div className="flex h-[32px] flex-col justify-center leading-none">
        <div className="text-[21px] font-black uppercase tracking-[0.03em] text-[#111827]">FIFA</div>
        <div className="mt-[1px] text-[5.4px] font-bold uppercase tracking-[0.08em] text-[#111827]">Official Licensed Product</div>
      </div>
    );
  }

  return (
    <span className={`flex h-[32px] items-center font-bold leading-none text-[#111827] ${brand === "StatsBomb" ? "text-[18px] tracking-[-0.05em]" : "text-[17px] tracking-[-0.04em]"}`}>
      {brand}
    </span>
  );
}

export function TrustedDataStrip({ brands }: { brands: string[] }) {
  return (
    <section className="border-y border-line bg-white">
      <div className="home-page-container grid min-h-[56px] grid-cols-1 items-center gap-2 py-2 lg:grid-cols-[205px_minmax(0,1fr)_300px] lg:gap-5">
        <div className="flex h-[32px] items-center whitespace-nowrap text-[9.75px] font-semibold uppercase tracking-[0.17em] text-muted">Trusted Data &amp; Insights</div>
        <div className="grid min-w-0 grid-cols-2 items-center gap-x-7 gap-y-2 text-[#1C2836] sm:grid-cols-4 xl:gap-x-10">
          {brands.map((brand) => (
            <BrandWordmark key={brand} brand={brand} />
          ))}
        </div>
        <div className="flex h-[32px] items-center justify-start gap-2.5 lg:justify-end">
          <span className="text-[10.5px] font-semibold text-muted">Secured by</span>
          <div className="flex h-[32px] items-center gap-2.5 rounded-2xl border border-line bg-[#F8FBFE] px-3.25">
            <ShieldCheck className="h-[17px] w-[17px] text-green" />
            <div className="flex flex-col justify-center leading-none">
              <div className="text-[11.5px] font-semibold text-ink">256-bit encryption</div>
              <div className="mt-[3px] text-[9.5px] text-muted">Your data is always protected.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
