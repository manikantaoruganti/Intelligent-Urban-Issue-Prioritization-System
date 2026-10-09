import { useState, useEffect } from 'react';
import { apiService, EnvironmentalAnalyticsReport } from '../services/api';
import { TrendingUp, AlertOctagon, CheckCircle2, ShieldCheck, BarChart3, Clock, Flame } from 'lucide-react';

export function Analytics() {
  const [analytics, setAnalytics] = useState<EnvironmentalAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadAnalytics = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiService.getEnvironmentalAnalytics();
        if (isMounted) setAnalytics(data);
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAnalytics();
    const interval = setInterval(loadAnalytics, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-medium">Computing environmental analytics...</p>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="p-4 bg-rose-950/50 border border-rose-800/60 rounded-xl flex items-center gap-3 text-rose-300 text-sm">
        <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
        <p>{error || 'Failed to load analytics data'}</p>
      </div>
    );
  }

  const StatCard = ({
    title,
    value,
    subtitle,
    icon: Icon
  }: {
    title: string;
    value: number | string;
    subtitle?: string;
    icon: React.ElementType;
  }) => (
    <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{title}</span>
        <Icon className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="text-3xl font-black text-white font-mono">{value}</div>
      {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
    </div>
  );

  const totalReports = analytics.totalIssues || 1;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-950/70 border border-emerald-900/40 p-6 rounded-xl">
        <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50 uppercase tracking-wider">
          Aggregated Incident Metrics
        </span>
        <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-emerald-400" />
          Environmental Intelligence Analytics
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
          Comprehensive resolution rates, category distributions, evidence confidence states, and 7-day report trends.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Incidents"
          value={analytics.totalIssues}
          subtitle={`${analytics.totalUserReported || 0} citizen / ${analytics.totalSimulated || 0} simulated`}
          icon={BarChart3}
        />
        <StatCard
          title="Resolution Rate"
          value={`${analytics.resolveRate}%`}
          subtitle={`${analytics.resolved} resolved incidents`}
          icon={CheckCircle2}
        />
        <StatCard
          title="Avg Priority Score"
          value={analytics.avgPriority}
          subtitle="Across active queue"
          icon={TrendingUp}
        />
        <StatCard
          title="Avg Resolution Time"
          value={analytics.avgResolutionHours > 0 ? `${analytics.avgResolutionHours}h` : 'N/A'}
          subtitle="Reported to resolution"
          icon={Clock}
        />
        <StatCard
          title="Active Hotspots"
          value={analytics.activeHotspotCount || 0}
          subtitle="Geographic clusters"
          icon={Flame}
        />
      </div>

      {/* 7-Day Trend Chart */}
      {analytics.dailyTrends && analytics.dailyTrends.length > 0 && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            7-Day Report & Resolution Volume Trend
          </h3>

          <div className="grid grid-cols-7 gap-2 pt-4 items-end h-40">
            {analytics.dailyTrends.map(day => {
              const maxVal = Math.max(...analytics.dailyTrends.map(d => Math.max(d.reported, d.resolved)), 1);
              const reportedPct = Math.round((day.reported / maxVal) * 100);
              const resolvedPct = Math.round((day.resolved / maxVal) * 100);

              return (
                <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1.5 w-full justify-center h-28">
                    {/* Reported Bar */}
                    <div
                      title={`${day.date}: ${day.reported} reported`}
                      className="w-3.5 bg-emerald-600 rounded-t transition-all hover:bg-emerald-500"
                      style={{ height: `${Math.max(reportedPct, 5)}%` }}
                    />
                    {/* Resolved Bar */}
                    <div
                      title={`${day.date}: ${day.resolved} resolved`}
                      className="w-3.5 bg-blue-600 rounded-t transition-all hover:bg-blue-500"
                      style={{ height: `${Math.max(resolvedPct, 5)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{day.date.slice(5)}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-slate-400 pt-2 border-t border-slate-900">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-emerald-600 rounded" />
              Incidents Reported
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-blue-600 rounded" />
              Incidents Resolved
            </span>
          </div>
        </div>
      )}

      {/* Grid: Category Breakdown + Evidence Confidence Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Environmental Categories */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white">Reports by Category</h3>
          <div className="space-y-3">
            {Object.entries(analytics.byEnvironmentalCategory || analytics.byCategory || {})
              .sort(([, a], [, b]) => b - a)
              .map(([cat, count]) => {
                const pct = Math.round((count / totalReports) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 capitalize">{cat.replace(/-/g, ' ')}</span>
                      <span className="font-mono text-slate-400">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Evidence Verification Distribution */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Evidence Verification Confidence State
          </h3>
          <div className="space-y-3">
            {Object.entries(analytics.verificationDistribution || {})
              .map(([level, count]) => {
                const pct = Math.round((count / totalReports) * 100);
                return (
                  <div key={level} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 capitalize">{level.replace('_', ' ')}</span>
                      <span className="font-mono text-slate-400">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-900">
            Confidence states indicate reporting corroboration and metadata quality.
          </p>
        </div>
      </div>
    </div>
  );
}
