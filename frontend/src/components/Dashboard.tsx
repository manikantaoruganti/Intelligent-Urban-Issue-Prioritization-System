import { useState, useEffect } from 'react';
import { apiService, Issue } from '../services/api';
import { IssueCard } from './IssueCard';
import { Search, RefreshCw, AlertOctagon, Layers } from 'lucide-react';

export function Dashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadIssues = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiService.getAllIssues();
      setIssues(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIssues();
    const interval = setInterval(loadIssues, 15000);
    return () => clearInterval(interval);
  }, []);

  // Filter issues deterministically
  const filteredIssues = issues.filter(issue => {
    // Status filter
    if (statusFilter !== 'all' && issue.status !== statusFilter) return false;

    // Severity filter
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;

    // Category filter
    const cat = issue.environmentalCategory || issue.category;
    if (categoryFilter !== 'all' && cat !== categoryFilter) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = issue.title.toLowerCase().includes(q);
      const matchDesc = issue.description.toLowerCase().includes(q);
      const matchCat = cat.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchCat;
    }

    return true;
  });

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'waste-accumulation', label: 'Waste Accumulation' },
    { value: 'waterlogging', label: 'Waterlogging' },
    { value: 'water-leak', label: 'Water Leak' },
    { value: 'air-pollution', label: 'Air Pollution' },
    { value: 'drainage-blockage', label: 'Drainage Blockage' },
    { value: 'other-environmental', label: 'Other Environmental' },
    { value: 'road-damage', label: 'Road Damage (Legacy)' },
    { value: 'cleanliness', label: 'Cleanliness (Legacy)' },
    { value: 'water-issue', label: 'Water Issue (Legacy)' },
    { value: 'traffic', label: 'Traffic (Legacy)' },
    { value: 'public-safety', label: 'Public Safety (Legacy)' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/70 border border-emerald-900/40 p-6 rounded-xl">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50 uppercase tracking-wider">
            Incident Intelligence Explorer
          </span>
          <h2 className="text-2xl font-bold text-white mt-2">Environmental Incident Queue</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Browse, search, and manage prioritized environmental reports sorted by deterministic priority scores.
          </p>
        </div>

        <button
          onClick={loadIssues}
          disabled={loading}
          className="self-start md:self-center flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Explorer
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, or category..."
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {categoryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="reported">Reported</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/50 border border-rose-800/60 rounded-xl flex items-center gap-3 text-rose-300 text-sm">
          <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Issues Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium">Loading prioritized queue...</p>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="py-16 text-center text-slate-500 bg-slate-950/60 border border-slate-800 rounded-xl p-6">
          <Layers className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-300">No Incidents Found</h4>
          <p className="text-xs text-slate-500 mt-1">No incidents match the active search query and filter selection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredIssues.map(issue => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onUpdate={loadIssues}
            />
          ))}
        </div>
      )}
    </div>
  );
}
