'use client';

import { useState, useRef } from 'react';
import { Search, ShieldCheck, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { cosineSimilarity, generateDeterministicEmbedding } from '@/lib/embeddings';
import Link from 'next/link';

interface ProjectVector {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  embedding: number[] | string | null;
}

const SAMPLE_PROMPTS = [
  'Automated web scraping, news sentiment analysis & topic clustering',
  'Multimodal VLM, YOLO OCR and dynamic RAG grading pipeline',
  'FastAPI microservices, Celery worker queues, and PostgreSQL database optimization',
];

export function SemanticSearch({ projects }: { projects: ProjectVector[] }) {
  const [jobDescription, setJobDescription] = useState('');
  const [matchResults, setMatchResults] = useState<{ id: string; score: number }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleMatchWithText = (text: string) => {
    const query = text.trim();
    if (!query) {
      textareaRef.current?.focus();
      return;
    }

    setIsProcessing(true);

    try {
      const queryVec = generateDeterministicEmbedding(query);

      const scored = projects
        .map((p) => {
          let emb = p.embedding;
          if (typeof emb === 'string') {
            try {
              emb = JSON.parse(emb);
            } catch {
              emb = null;
            }
          }
          if (!emb || !Array.isArray(emb) || emb.length === 0) {
            emb = generateDeterministicEmbedding(`${p.title} ${p.tagline}`);
          }

          const score = cosineSimilarity(queryVec, emb);
          return { id: p.id, score: Math.round(score * 100) };
        })
        .sort((a, b) => b.score - a.score);

      setMatchResults(scored);
    } catch (err) {
      console.error('Semantic ranking error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMatch = () => {
    const currentText = jobDescription || textareaRef.current?.value || '';
    handleMatchWithText(currentText);
  };

  const handleApplySample = (prompt: string) => {
    setJobDescription(prompt);
    textareaRef.current?.focus();
    handleMatchWithText(prompt);
  };

  const handleReset = () => {
    setJobDescription('');
    setMatchResults([]);
    textareaRef.current?.focus();
  };

  // Text typed before the page finished loading is only in the textarea, not in the state
  // eslint-disable-next-line react-hooks/refs
  const hasInput = Boolean(jobDescription.trim() || textareaRef.current?.value.trim());

  return (
    <section id="ai-matcher" className="py-20 border-t border-border bg-[#F5F4EE]/60">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-border">
          <div>
            <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
              Semantic Search
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-brand-dark mt-1">
              AI Job Description Matcher
            </h2>
            <p className="text-sm text-brand-muted mt-1.5 max-w-xl">
              Paste your engineering requirements or keywords to compute instant cosine similarity across my project portfolio.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-border text-brand-dark text-xs font-medium shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Client-Side — 0 Private Data Transmitted</span>
          </div>
        </div>

        {/* Input Box Card */}
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="jd-input" className="block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Job Description / Technology Stack Criteria
            </label>
            <span className="text-[11px] font-mono text-brand-muted">
              Press <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-brand-dark font-semibold">Ctrl+Enter</kbd> to match
            </span>
          </div>
          
          <textarea
            id="jd-input"
            ref={textareaRef}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            onInput={(e) => setJobDescription((e.target as HTMLTextAreaElement).value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleMatch();
              }
            }}
            placeholder="Paste your job description requirements, e.g.: 'Looking for an AI / Backend Engineer with experience in FastAPI microservices, Celery workers, LangChain RAG pipelines, and PostgreSQL database optimization...'"
            className="w-full h-28 bg-[#FAF9F6] border border-border rounded-2xl p-4 text-sm text-brand-dark placeholder-brand-muted/70 focus:outline-none focus:border-brand-dark focus:bg-white transition resize-none leading-relaxed"
          />

          {/* Quick Clickable Suggestions */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-brand-muted flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-warm-orange" />
              <span>Or try an instant sample query:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleApplySample(prompt)}
                  className="text-xs px-3 py-1.5 rounded-full bg-[#FAF9F6] hover:bg-surface-elevated border border-border hover:border-brand-dark/40 text-brand-dark transition text-left cursor-pointer active:scale-98"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border/60">
            <span className="text-xs text-brand-muted font-mono">
              Evaluated via in-browser 384-dimensional cosine dot-product
            </span>

            <div className="flex items-center gap-3">
              {(matchResults.length > 0 || hasInput) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-border hover:border-brand-dark text-xs font-semibold text-brand-dark transition cursor-pointer active:scale-98"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              )}
              <button
                type="button"
                onClick={handleMatch}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-xs font-semibold transition shadow-sm cursor-pointer active:scale-98 ${
                  hasInput
                    ? 'bg-brand-dark hover:bg-neutral-800'
                    : 'bg-neutral-800/80 hover:bg-brand-dark'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                {isProcessing ? 'Calculating Vectors...' : 'Compute Relevance Match'}
              </button>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        <div>
          {matchResults.length > 0 && (
            <div className="space-y-4 pt-2 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-mono text-brand-muted uppercase tracking-wider pb-2">
                <span>Ranked Portfolio Matches ({matchResults.length})</span>
                <span>Sorted by Cosine Similarity</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchResults.map((res) => {
                  const proj = projects.find((p) => p.id === res.id);
                  if (!proj) return null;
                  return (
                    <Link
                      key={res.id}
                      href={`/projects/${proj.slug}`}
                      className="group bg-white p-6 rounded-2xl border border-border hover:border-brand-dark hover:shadow-md transition flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-brand-dark group-hover:text-warm-orange transition flex items-center gap-1.5">
                          {proj.title}
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition" />
                        </h4>
                        <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">
                          {proj.tagline}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center justify-center px-3 py-1.5 rounded-full bg-warm-apricot/80 border border-warm-amber/30 text-amber-900 font-mono text-xs font-bold">
                        {res.score}% Match
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
