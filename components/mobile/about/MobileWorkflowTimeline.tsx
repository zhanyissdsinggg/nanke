const steps = [
  {
    step: "1",
    title: "Select Match",
    body: "Choose any World Cup match and explore comprehensive data.",
  },
  {
    step: "2",
    title: "Verify Data",
    body: "We aggregate and validate data from trusted global sources.",
  },
  {
    step: "3",
    title: "Run AI Models",
    body: "Our models analyze thousands of signals in real time.",
  },
  {
    step: "4",
    title: "Unlock Insights",
    body: "Get predictions, momentum, stats, reports, and more instantly.",
  },
];

export function MobileWorkflowTimeline() {
  return (
    <section>
      <h2 className="text-[20px] font-black leading-tight text-white">How the platform works</h2>
      <div className="mt-4 space-y-3">
        {steps.map((item) => (
          <div key={item.step} className="grid grid-cols-[30px_1fr] gap-3">
            <div className="relative flex justify-center">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-green text-[14px] font-black text-white">
                {item.step}
              </span>
            </div>
            <div className="rounded-[14px] border border-white/[0.10] bg-[#071522]/92 px-4 py-3.5">
              <div className="text-[16px] font-bold text-white">{item.title}</div>
              <div className="mt-1 text-[12px] leading-[1.45] text-white/60">{item.body}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
