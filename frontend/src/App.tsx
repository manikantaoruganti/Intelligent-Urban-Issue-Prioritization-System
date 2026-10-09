import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import { Overview } from './components/Overview';
import { Dashboard } from './components/Dashboard';
import { HotspotView } from './components/HotspotView';
import { Analytics } from './components/Analytics';
import { ReportForm } from './components/ReportForm';
import {
  Building2,
  LayoutDashboard,
  Layers,
  Flame,
  TrendingUp,
  PlusCircle,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';

type TabView = 'overview' | 'issues' | 'hotspots' | 'analytics' | 'report';

function App() {
  const [activeTab, setActiveTab] = useState<TabView>('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const checkConnection = async () => {
    setCheckingHealth(true);
    try {
      const isOk = await apiService.checkHealth();
      setBackendConnected(isOk);
    } catch (_) {
      setBackendConnected(false);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleReportSuccess = () => {
    setRefreshKey(prev => prev + 1);
    setActiveTab('overview');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'issues', label: 'Issues Explorer', icon: Layers },
    { id: 'hotspots', label: 'Hotspot Hub', icon: Flame },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'report', label: 'Report Issue', icon: PlusCircle }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <header className="bg-slate-950/90 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-950 border border-emerald-800/60 rounded-xl text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">CityPulse</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/60 uppercase">
                  Environmental Intelligence
                </span>
              </div>
              <p className="text-xs text-slate-400">Civic Issue Prioritization & Spatial Hotspots</p>
            </div>
          </div>

          {/* Connection Status Pill & Refresh */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs">
              <span className="relative flex h-2 w-2">
                {backendConnected === true && (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </>
                )}
                {backendConnected === false && (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                )}
                {backendConnected === null && (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                )}
              </span>
              <span className="text-slate-300 font-medium text-[11px]">
                {backendConnected === true && 'API Online'}
                {backendConnected === false && 'Backend Offline'}
                {backendConnected === null && 'Checking API...'}
              </span>
            </div>

            <button
              onClick={() => {
                checkConnection();
                setRefreshKey(prev => prev + 1);
              }}
              title="Refresh connection & active view"
              className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${checkingHealth ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Shell */}
      <div className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <nav className="bg-slate-950/70 border border-slate-800 rounded-xl p-2 space-y-1 sticky top-20">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabView)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Platform Info Box */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 text-xs text-slate-400 space-y-2 hidden lg:block">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Explainable Decision Engine
            </div>
            <p className="text-[11px] leading-relaxed">
              Priority scores are computed deterministically using severity, category impact, time waiting, evidence confidence, and spatial recurrence.
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <Overview
              key={refreshKey}
              onNavigateToIssues={() => setActiveTab('issues')}
              onNavigateToHotspots={() => setActiveTab('hotspots')}
              onNavigateToAnalytics={() => setActiveTab('analytics')}
            />
          )}

          {activeTab === 'issues' && (
            <Dashboard key={refreshKey} />
          )}

          {activeTab === 'hotspots' && (
            <HotspotView key={refreshKey} />
          )}

          {activeTab === 'analytics' && (
            <Analytics key={refreshKey} />
          )}

          {activeTab === 'report' && (
            <ReportForm onSuccess={handleReportSuccess} />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 CityPulse Environmental Intelligence — Bharat Builds Tour Hackathon</p>
          <p className="text-[11px] text-slate-600">
            Self-contained Express & React architecture • No external cloud dependencies
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
