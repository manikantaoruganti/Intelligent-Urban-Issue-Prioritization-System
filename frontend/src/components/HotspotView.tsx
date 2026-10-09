import { useEffect, useState } from 'react';
import { apiService, EnvironmentalHotspot } from '../services/api';
import { Flame, MapPin, RefreshCw, Layers, ShieldAlert, Filter, AlertCircle } from 'lucide-react';

export function HotspotView() {
  const [hotspots, setHotspots] = useState<EnvironmentalHotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [minCluster, setMinCluster] = useState(3);
  const [windowDays, setWindowDays] = useState(30);

  const fetchHotspots = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiService.getHotspots({ minCluster, windowDays });
      setHotspots(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load spatial hotspots');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotspots();
  }, [minCluster, windowDays]);

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-rose-950/80 text-rose-300 border-rose-800/60';
      case 'medium': return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      default: return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/70 border border-emerald-900/40 p-6 rounded-xl">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50 uppercase tracking-wider">
            Spatial Incident Analytics
          </span>
          <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
            <Flame className="w-6 h-6 text-emerald-400" />
            Geographic Hotspot Intelligence
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Detecting spatial clustering of active environmental reports using grid cell partitioning (~550m radius).
          </p>
        </div>

        <button
          onClick={fetchHotspots}
          disabled={loading}
          className="self-start md:self-center flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Recalculate Clusters
        </button>
      </div>

      {/* Methodology Disclaimer */}
      <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl flex items-start gap-3 text-xs text-emerald-300/90 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-emerald-200 font-semibold">Methodology Note: </strong>
          Hotspot clusters represent geographic aggregations of unresolved citizen reports within grid cells. They highlight priority areas for municipal response dispatch, but do not imply laboratory-verified environmental contamination.
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Filter className="w-4 h-4 text-emerald-400" />
          <span>Hotspot Detection Parameters</span>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Min Reports per Cell:</label>
            <select
              value={minCluster}
              onChange={e => setMinCluster(Number(e.target.value))}
              className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value={2}>2+ reports</option>
              <option value={3}>3+ reports (Default)</option>
              <option value={5}>5+ reports (High density)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Time Window:</label>
            <select
              value={windowDays}
              onChange={e => setWindowDays(Number(e.target.value))}
              className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days (Default)</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/50 border border-rose-800/60 rounded-xl flex items-center gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Hotspots Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium">Partitioning spatial grid cells...</p>
        </div>
      ) : hotspots.length === 0 ? (
        <div className="py-16 text-center text-slate-500 bg-slate-950/60 border border-slate-800 rounded-xl p-6 space-y-2">
          <Flame className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-300">No Spatial Hotspots Detected</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            No active grid cells match the current criteria (minimum {minCluster} unresolved reports within ~550m in the last {windowDays} days).
          </p>
          <p className="text-[11px] text-slate-500 max-w-md mx-auto">
            Try adjusting the report threshold (e.g., to 2+ reports) or expanding the time window to view broader spatial clusters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotspots.map(hotspot => (
            <div
              key={hotspot.id}
              className="bg-slate-950/80 border border-slate-800 hover:border-emerald-800/60 rounded-xl p-5 space-y-4 transition-all hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400">{hotspot.id}</span>
                <span className={`px-2.5 py-0.5 rounded text-xs font-semibold border ${getSeverityBadgeColor(hotspot.severity)}`}>
                  {hotspot.severity.toUpperCase()} CLUSTER
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="text-2xl font-black text-white font-mono flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    {hotspot.issueCount}
                    <span className="text-xs font-normal text-slate-400">Unresolved Reports</span>
                  </div>
                  {hotspot.avgPriority !== undefined && (
                    <div className="text-right">
                      <span className="text-xs font-mono text-amber-400 font-bold">Avg {hotspot.avgPriority}</span>
                      <span className="text-[10px] text-slate-500 block font-sans font-normal">Score</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Centroid: {hotspot.centroid.latitude.toFixed(4)}°, {hotspot.centroid.longitude.toFixed(4)}°</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                {hotspot.explanation}
              </p>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    Category Breakdown
                  </span>
                  {hotspot.highestPriority !== undefined && (
                    <span className="text-[10px] text-slate-400 font-mono">Max Score: <strong className="text-rose-400">{hotspot.highestPriority}</strong></span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {Object.entries(hotspot.categoryCounts).map(([cat, count]) => (
                    <div key={cat} className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 capitalize">{cat.replace(/-/g, ' ')}</span>
                      <span className="font-mono text-slate-200 font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-900 flex justify-between items-center text-[11px] text-slate-500">
                <span>Dominant: <strong className="text-slate-300 capitalize">{hotspot.dominantCategory.replace(/-/g, ' ')}</strong></span>
                <span>{hotspot.issueIds.length} Report IDs</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
