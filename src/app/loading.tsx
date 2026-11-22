export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="w-4 h-4 rounded-full bg-accent-cyan animate-ping" />
        <span className="font-mono text-sm tracking-wider text-slate-300">
          RESOLVING EDGE RESPONSE...
        </span>
      </div>
    </div>
  );
}
