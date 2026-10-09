import { useEffect, useState } from 'react';
import { apiService, PriorityExplanationResponse } from '../services/api';
import { X, ShieldAlert, Sparkles, Layers, Clock, AlertTriangle } from 'lucide-react';

interface PriorityExplanationModalProps {
  issueId: string;
  onClose: () => void;
}

export function PriorityExplanationModal({ issueId, onClose }: PriorityExplanationModalProps) {
  const [data, setData] = useState<PriorityExplanationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function fetchExplanation() {
      setLoading(true);
      setError('');
      try {
        const result = await apiService.getIssuePriorityExplanation(issueId);
        if (isMounted) setData(result);
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : 'Failed to load explanation');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchExplanation();
    return () => {
      isMounted = false;
    };
  }, [issueId]);

  const getPriorityBadgeColor = (color: string) => {
    switch (color) {
      case 'red': return 'bg-rose-950/80 text-rose-300 border-rose-800/60';
      case 'orange': return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      case 'yellow': return 'bg-yellow-950/80 text-yellow-300 border-yellow-800/60';
      default: return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    }
  };

  const getConfidenceBadgeColor = (level: string) => {
    switch (level) {
      case 'verified': return 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50';
      case 'corroborated': return 'bg-teal-900/60 text-teal-300 border-teal-700/50';
      case 'single_report': return 'bg-amber-900/60 text-amber-300 border-amber-700/50';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-emerald-900/40 rounded-xl shadow-2xl text-slate-100 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-950 border border-emerald-800/50 rounded-lg text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Explainable Priority Breakdown</h3>
              <p className="text-xs text-slate-400">Deterministic multi-factor score calculation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {loading ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-3">
              <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium">Computing score explanation...</p>
            </div>
          ) : error || !data ? (
            <div className="p-4 bg-rose-950/40 border border-rose-800/50 rounded-lg flex items-center gap-3 text-rose-300 text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <p>{error || 'Failed to generate priority explanation'}</p>
            </div>
          ) : (
            <>
              {/* Title & Overall Score Header */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h4 className="font-semibold text-base text-white">{data.title}</h4>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700 capitalize">
                      {data.category.replace(/-/g, ' ')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 capitalize">
                      {data.severity} severity
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium border capitalize ${getConfidenceBadgeColor(data.confidence?.level || 'unconfirmed')}`}>
                      Confidence: {(data.confidence?.level || 'unconfirmed').replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="text-right flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
                  <div>
                    <div className="text-xs text-slate-400 uppercase font-mono tracking-wider">Priority Score</div>
                    <div className="text-3xl font-black text-white font-mono">{data.priority}<span className="text-sm font-normal text-slate-500">/100</span></div>
                  </div>
                  <span className={`px-3 py-1 rounded-md text-xs font-semibold border ${getPriorityBadgeColor(data.priorityColor)}`}>
                    {data.priorityLabel}
                  </span>
                </div>
              </div>

              {/* Confidence Disclosure Banner */}
              <div className="p-3.5 bg-emerald-950/30 border border-emerald-900/50 rounded-lg text-xs text-emerald-300/90 leading-relaxed flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-200 font-semibold">Evidence Confidence Note: </strong>
                  {data.confidence?.reasoning || 'Confidence reflects report corroboration and metadata quality, not a laboratory-confirmed pollution measurement.'}
                </div>
              </div>

              {/* Factor Breakdown List */}
              <div className="space-y-4">
                <h5 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  Scoring Component Contributions
                </h5>

                <div className="space-y-3">
                  {data.explanation.map((item, index) => {
                    const isPositive = item.points >= 0;
                    const pct = item.maxPoints > 0 ? Math.min(100, Math.max(0, (item.points / item.maxPoints) * 100)) : (item.points < 0 ? 100 : 0);

                    return (
                      <div key={index} className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="text-slate-200">{item.factor}</span>
                          <span className={`font-mono font-semibold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {isPositive ? `+${item.points}` : item.points} {item.maxPoints > 0 ? `(max ${item.maxPoints})` : 'pts'}
                          </span>
                        </div>

                        {item.maxPoints > 0 && (
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}

                        <p className="text-xs text-slate-400">{item.reason}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recurrence Context */}
              {data.recurrence && (
                <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-lg space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300 font-medium">
                    <span className="flex items-center gap-1.5 text-slate-200">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      Geographic Recurrence Assessment
                    </span>
                    <span className={data.recurrence.isRecurring ? 'text-amber-400 font-semibold' : 'text-slate-400'}>
                      {data.recurrence.isRecurring ? `Recurring (${data.recurrence.count} reports)` : 'Isolated Incident'}
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    Evaluated within a {data.recurrence.radiusKm} km radius over a {data.recurrence.windowDays}-day window.
                    {data.recurrence.isRecurring
                      ? ` Found ${data.recurrence.count - 1} matching unresolved report(s) in the vicinity.`
                      : ' No active similar incidents detected nearby.'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
          >
            Close Breakdown
          </button>
        </div>
      </div>
    </div>
  );
}
