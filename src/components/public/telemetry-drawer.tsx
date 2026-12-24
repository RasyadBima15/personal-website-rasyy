'use client';

import { useState } from 'react';
import { Activity, X, Copy, Check, Server, Database, ShieldCheck, Zap } from 'lucide-react';

export function TelemetryDrawer({ aiMatcherEnabled }: { aiMatcherEnabled: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyCurl = () => {
    navigator.clipboard.writeText('curl -I https://rasyad.dev');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Floating Status Pill */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-border text-brand-dark text-xs font-mono font-medium shadow-md hover:border-brand-dark transition"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Edge Telemetry: 14ms HIT</span>
      </button>

      {/* Slide-out / Modal Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-border rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2.5 text-brand-dark font-display font-bold text-base uppercase">
                <Activity className="w-4 h-4 text-warm-orange" /> System Architecture & Telemetry
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-brand-muted hover:text-brand-dark transition p-1.5 rounded-full hover:bg-surface-elevated"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF9F6] border border-border">
                <span className="flex items-center gap-2 text-brand-dark">
                  <Zap className="w-3.5 h-3.5 text-warm-orange" /> Edge Cache Status:
                </span>
                <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  X-Edge-Cache: HIT (ISR)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF9F6] border border-border">
                <span className="flex items-center gap-2 text-brand-dark">
                  <Database className="w-3.5 h-3.5 text-warm-orange" /> Relational Layer:
                </span>
                <span className="text-brand-dark font-semibold">Neon Postgres Cloud</span>
              </div>

              {aiMatcherEnabled && (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF9F6] border border-border">
                  <span className="flex items-center gap-2 text-brand-dark">
                    <ShieldCheck className="w-3.5 h-3.5 text-warm-orange" /> Local AI Engine:
                  </span>
                  <span className="text-brand-dark font-semibold">In-Browser WASM</span>
                </div>
              )}

              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF9F6] border border-border">
                <span className="flex items-center gap-2 text-brand-dark">
                  <Server className="w-3.5 h-3.5 text-warm-orange" /> Media Storage:
                </span>
                <span className="text-brand-dark font-semibold">Cloudflare R2 (0 Egress)</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-brand-muted mb-2">
                <span>Direct Verification cURL</span>
                <button
                  onClick={copyCurl}
                  className="flex items-center gap-1 text-warm-orange hover:underline font-semibold"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy cURL'}
                </button>
              </div>
              <div className="p-3 bg-[#FAF9F6] border border-border rounded-2xl text-[11px] font-mono text-brand-dark select-all overflow-x-auto">
                curl -I https://rasyad.dev
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
