import { useState, useEffect } from 'react';
import { apiService, type AnalyticsData } from '../services/api';
import { TrendingUp, AlertCircle } from 'lucide-react';

export function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const data = await apiService.getAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
    const interval = setInterval(loadAnalytics, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <p className="text-gray-600">Loading analytics...</p>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-600" />
        <p className="text-red-800">{error || 'Failed to load analytics'}</p>
      </div>
    );
  }

  const StatCard = ({
    title,
    value,
    subtitle,
    color
  }: {
    title: string;
    value: number | string;
    subtitle?: string;
    color: string;
  }) => (
    <div className={`rounded-lg shadow-md p-6 ${color}`}>
      <p className="text-gray-600 text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
      {subtitle && <p className="text-gray-700 text-xs mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <TrendingUp className="w-6 h-6" />
        Analytics
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Issues"
          value={analytics.totalIssues}
          color="bg-blue-50"
        />
        <StatCard
          title="Resolved"
          value={analytics.resolved}
          subtitle={`${analytics.resolveRate}% resolution rate`}
          color="bg-green-50"
        />
        <StatCard
          title="Avg Priority"
          value={analytics.avgPriority}
          color="bg-orange-50"
        />
        <StatCard
          title="In Progress"
          value={analytics.byStatus['in-progress'] || 0}
          color="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            By Category
          </h3>
          <div className="space-y-3">
            {Object.entries(analytics.byCategory)
              .sort(([, a], [, b]) => b - a)
              .map(([category, count]) => (
                <div
                  key={category}
                  className="flex justify-between items-center"
                >
                  <span className="text-gray-700 capitalize">
                    {category.replace('-', ' ')}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(count / analytics.totalIssues) * 100}%`
                        }}
                      />
                    </div>
                    <span className="font-semibold text-gray-900 w-8">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            By Severity
          </h3>
          <div className="space-y-3">
            {['critical', 'high', 'medium', 'low'].map(severity => {
              const count = analytics.bySeverity[severity] || 0;
              const colors: Record<string, string> = {
                critical: 'bg-red-600',
                high: 'bg-orange-600',
                medium: 'bg-yellow-600',
                low: 'bg-green-600'
              };

              return (
                <div
                  key={severity}
                  className="flex justify-between items-center"
                >
                  <span className="text-gray-700 capitalize">
                    {severity}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`${colors[severity]} h-2 rounded-full`}
                        style={{
                          width: `${(count / analytics.totalIssues) * 100}%`
                        }}
                      />
                    </div>
                    <span className="font-semibold text-gray-900 w-8">
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Status Distribution
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {['reported', 'in-progress', 'resolved'].map(status => {
            const count = analytics.byStatus[status] || 0;
            const colors: Record<string, string> = {
              reported: 'text-yellow-600 bg-yellow-50',
              'in-progress': 'text-blue-600 bg-blue-50',
              resolved: 'text-green-600 bg-green-50'
            };

            return (
              <div
                key={status}
                className={`rounded-lg p-4 text-center ${colors[status]}`}
              >
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-sm capitalize font-medium">
                  {status.replace('-', ' ')}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
