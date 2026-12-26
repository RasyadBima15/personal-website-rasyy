const STEPS = ['data', 'model', 'answer'];
// Defined in globals.css: each node fills when the dot lands on it
const NODES = ['loader-node-1', 'loader-node-2', 'loader-node-3'];

/** Loading state: the orange dot of the logo hops from data to model to answer. CSS only, so it ships no JavaScript. */
export function PipelineLoader() {
  return (
    <div role="status" className="loader min-h-[60vh] flex items-center justify-center">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className="relative w-60 pt-12">
        <div className="loader-travel absolute top-9 left-[34px]">
          <span className="loader-ball block w-3 h-3 rounded-full bg-warm-orange" />
        </div>

        <span className="absolute top-[54px] left-10 right-10 h-px bg-border-strong" />
        <div className="relative grid grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step} className="flex flex-col items-center gap-3">
              <span className="relative w-3.5 h-3.5 rounded-full bg-background border-2 border-brand-dark">
                <span className={`${NODES[i]} absolute -inset-0.5 rounded-full bg-brand-dark`} />
              </span>
              <span className="font-mono text-xs font-semibold text-brand-dark">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
