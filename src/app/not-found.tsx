import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 text-slate-100">
      <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center space-y-6">
        <div className="w-14 h-14 bg-primary-500/10 border border-primary-500/20 rounded-xl flex items-center justify-center mx-auto text-primary-400">
          <FileQuestion className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-mono text-white">404: Route Not Found</h2>
          <p className="text-sm text-slate-400 mt-2 font-sans">
            The requested technical path or case study does not exist in the routing manifest.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-mono font-medium transition shadow-lg shadow-primary-600/20"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
