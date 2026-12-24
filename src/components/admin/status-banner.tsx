import { AlertCircle, Check } from 'lucide-react';

export interface Status {
  text: string;
  isError?: boolean;
}

export function StatusBanner({ status }: { status: Status | null }) {
  if (!status) return null;
  const Icon = status.isError ? AlertCircle : Check;
  return (
    <div
      role={status.isError ? 'alert' : 'status'}
      className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center gap-2 ${
        status.isError
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" /> {status.text}
    </div>
  );
}
