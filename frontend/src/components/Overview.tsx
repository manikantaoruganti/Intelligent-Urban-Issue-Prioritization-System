import { useEffect, useState } from 'react';
import { apiService, Issue, EnvironmentalHotspot, EnvironmentalAnalyticsReport } from '../services/api';
import { PriorityExplanationModal } from './PriorityExplanationModal';
import { AddEvidenceModal } from './AddEvidenceModal';
import {
  AlertOctagon,
  Flame,
  Activity,
  CheckCircle,
  TrendingUp,
  RefreshCw,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  Info
} from 'lucide-react';

interface OverviewProps {
  onNavigateToIssues: () => void;
  onNavigateToHotspots: () => void;
  onNavigateToAnalytics: () => void;
}

export function Overview({ onNavigateToIssues, onNavigateToHotspots, onNavigateToAnalytics }: OverviewProps) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [hotspots, setHotspots] = useState<EnvironmentalHotspot[]>([]);
  const [analytics, setAnalytics] = useState<EnvironmentalAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedExplainId, setSelectedExplainId] = useState<string | null>(null);
  const [selectedEvidenceIssue, setSelectedEvidenceIssue] = useState<Issue | null>(null);

  const loadOverviewData = async () => {
    setLoading(true);
    setError('');
    try {
      const [issuesData, hotspotsData, analyticsData] = await Promise.all([
        apiService.getAllIssues(),
        apiService.getHotspots(),
        apiService.getEnvironmentalAnalytics()
      ]);
      setIssues(issuesData);
      setHotspots(hotspotsData);
      setAnalytics(analyticsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load overview data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverviewData();
  }, []);

  const simulatedCount = issues.filter(i => i.isSimulated).length;
  const topPrioritized = [...issues].sort((a, b) => b.priority - a.priority).slice(0, 4);

  const getPriorityBadgeColor = (color: string) => {
    switch (color) {
      case 'red': return 'bg-rose-950/80 text-rose-300 border-rose-800/60';
      case 'orange': return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      case 'yellow': return 'bg-yellow-950/80 text-yellow-300 border-yellow-800/60';
      default: return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/70 border border-emerald-900/40 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50 uppercase tracking-wider">
              Environmental Decision Support
            </span>
            {simulatedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-medium bg-amber-950/60 text-amber-300 border border-amber-800/40">
                Contains {simulatedCount} Simulated Demo Reports
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-white mt-2">Executive Incident Intelligence</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Real-time urban issue aggregation, explainable multi-factor priority scoring, and spatial hotspot detection across Hyderabad and Bengaluru.
          </p>
        </div>

        <button
          onClick={loadOverviewData}
          disabled={loading}
          className="self-start md:self-center flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Intelligence
        </button>
      </div>

      {/* Simulated Data Disclosure */}
      {simulatedCount > 0 && (
        <div className="p-3.5 bg-amber-950/30 border border-amber-800/40 rounded-lg flex items-start gap-3 text-xs text-amber-200/90">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300 font-semibold">Synthetic Demonstration Notice: </strong>
            This deployment includes synthetic environmental incidents (marked with a <span className="font-mono text-amber-300">SIMULATED</span> tag) for hackathon evaluation. Simulated records represent illustrative citizen reports and are not laboratory pollution measurements.
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/50 border border-rose-800/60 rounded-xl flex items-center gap-3 text-rose-300 text-sm">
          <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Reports</span>
            <Activity className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-3xl font-black text-white font-mono">{analytics?.totalIssues ?? issues.length}</div>
          <div className="text-[11px] text-slate-500">{analytics?.totalUserReported ?? 0} citizen, {analytics?.totalSimulated ?? 0} simulated</div>
        </div>

        <div className="p-5 bg-slate-950/80 border border-emerald-900/30 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-400">
            <span>Active Hotspots</span>
            <Flame className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-300 font-mono">{hotspots.length}</div>
          <div className="text-[11px] text-slate-500">Grid clusters (≥ 3 active)</div>
        </div>

        <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>In-Progress</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-black text-blue-400 font-mono">{analytics?.byStatus['in-progress'] || 0}</div>
          <div className="text-[11px] text-slate-500">Active municipal dispatch</div>
        </div>

        <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Resolution Rate</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-400 font-mono">{analytics?.resolveRate ?? 0}%</div>
          <div className="text-[11px] text-slate-500">{analytics?.resolved ?? 0} resolved incidents</div>
        </div>

        <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average Score</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-300 font-mono">{analytics?.avgPriority ?? 0}</div>
          <div className="text-[11px] text-slate-500">Across active queue</div>
        </div>
      </div>

      {/* Main Content Grid: Top Priority Queue + Hotspots Quick View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Priority Issues Queue */}
        <div className="lg:col-span-2 space-y-4 bg-slate-950/60 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Highest Urgency Incidents
            </h3>
            <button
              onClick={onNavigateToIssues}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              View All ({issues.length})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 text-xs">Loading queue...</div>
          ) : topPrioritized.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">No incidents reported yet.</div>
          ) : (
            <div className="space-y-3">
              {topPrioritized.map(issue => (
                <div
                  key={issue.id}
                  className="p-4 bg-slate-900 border border-slate-800 rounded-lg hover:border-emerald-800/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700 capitalize">
                        {(issue.environmentalCategory || issue.category).replace(/-/g, ' ')}
                      </span>
                      {issue.isSimulated && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-950/80 text-amber-300 border border-amber-800/60">
                          SIMULATED
                        </span>
                      )}
                      {issue.isRecurring && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-950/80 text-purple-300 border border-purple-800/60">
                          RECURRING
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 capitalize">
                        Status: <strong className="text-slate-200">{issue.status}</strong>
                      </span>
                    </div>

                    <h4 className="font-medium text-sm text-white">{issue.title}</h4>
                    {issue.description && (
                      <p className="text-xs text-slate-400 line-clamp-1">{issue.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                    <div className="text-right">
                      <div className="text-2xl font-black text-white font-mono">{issue.priority}</div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityBadgeColor(issue.priorityColor)}`}>
                        {issue.priorityLabel}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedExplainId(issue.id)}
                      className="px-3 py-1.5 bg-emerald-950 border border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      Explain Score
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hotspot Intelligence Sidebar */}
        <div className="space-y-4 bg-slate-950/60 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-emerald-400" />
              Active Spatial Hotspots
            </h3>
            <button
              onClick={onNavigateToHotspots}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              Hotspot Hub
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 text-xs">Computing spatial clusters...</div>
          ) : hotspots.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs bg-slate-900 rounded-lg p-4">
              No active spatial clusters detected ($\ge 3$ reports within ~550m).
            </div>
          ) : (
            <div className="space-y-3">
              {hotspots.slice(0, 3).map(hotspot => (
                <div key={hotspot.id} className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-emerald-400">{hotspot.id}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-950/80 text-rose-300 border border-rose-800/60">
                      {hotspot.issueCount} Unresolved Reports
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{hotspot.centroid.latitude.toFixed(4)}°, {hotspot.centroid.longitude.toFixed(4)}°</span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">{hotspot.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {selectedExplainId && (
        <PriorityExplanationModal
          issueId={selectedExplainId}
          onClose={() => setSelectedExplainId(null)}
        />
      )}

      {selectedEvidenceIssue && (
        <AddEvidenceModal
          issue={selectedEvidenceIssue}
          onClose={() => setSelectedEvidenceIssue(null)}
          onSuccess={loadOverviewData}
        />
      )}
    </div>
  );
}
