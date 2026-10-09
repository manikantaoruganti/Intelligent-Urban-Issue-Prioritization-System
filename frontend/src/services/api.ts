const getApiBaseUrl = (): string => {
  let url = (
    import.meta.env?.VITE_API_URL ||
    import.meta.env?.VITE_API_BASE_URL ||
    ''
  ).trim();

  if (!url) {
    const isProduction =
      import.meta.env.PROD ||
      (typeof window !== 'undefined' &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1');

    url = isProduction
      ? 'https://intelligent-urban-issue-prioritization.onrender.com/api'
      : 'http://localhost:3001/api';
  }

  // Strip trailing slashes
  url = url.replace(/\/+$/, '');

  // Handle accidental duplicate /api at the end (.../api/api -> .../api)
  if (url.endsWith('/api/api')) {
    url = url.slice(0, -4);
  }

  // Handle accidental trailing /issues (.../api/issues -> .../api)
  if (url.endsWith('/issues')) {
    url = url.slice(0, -7);
  }

  return url;
};

const API_BASE = getApiBaseUrl();

export interface Location {
  latitude: number;
  longitude: number;
}

export interface PriorityFactor {
  factor: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface EvidenceRecord {
  id: string;
  type: 'photo' | 'observation' | 'sensor_reading' | 'official_report';
  source: 'citizen' | 'sensor' | 'official' | 'simulated';
  description?: string;
  submittedAt: string;
  verificationState: 'unverified' | 'pending' | 'verified' | 'disputed';
  sourceAttribution?: string;
}

export interface ConfidenceLevel {
  level: 'verified' | 'corroborated' | 'single_report' | 'unconfirmed';
  score: number;
  reasoning: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  environmentalCategory?: 'waste-accumulation' | 'waterlogging' | 'water-leak' | 'air-pollution' | 'drainage-blockage' | 'other-environmental' | string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  location: Location;
  status: 'reported' | 'in-progress' | 'resolved';
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  votes: number;
  priority: number;
  priorityLabel: string;
  priorityColor: string;
  priorityExplanation?: PriorityFactor[];
  confidence?: ConfidenceLevel;
  isRecurring?: boolean;
  recurrenceCount?: number;
  hotspotId?: string | null;
  evidenceCount?: number;
  evidence?: EvidenceRecord[];
  isSimulated?: boolean;
}

export interface Analytics {
  totalIssues: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
  byStatus: Record<string, number>;
  avgPriority: number;
  resolved: number;
  resolveRate: number;
}

export type AnalyticsData = Analytics;

export interface EnvironmentalHotspot {
  id: string;
  centroid: Location;
  location?: Location;
  issueCount: number;
  dominantCategory: string;
  severity: 'high' | 'medium' | 'low';
  categoryCounts: Record<string, number>;
  avgPriority?: number;
  highestPriority?: number;
  issueIds: string[];
  explanation: string;
}

export interface EnvironmentalAnalyticsReport extends Analytics {
  totalUserReported: number;
  totalSimulated: number;
  avgResolutionHours: number;
  byEnvironmentalCategory: Record<string, number>;
  resolutionRateByCategory: Record<string, number>;
  verificationDistribution: Record<string, number>;
  activeHotspotCount: number;
  dailyTrends: Array<{ date: string; reported: number; resolved: number }>;
}

export interface PriorityExplanationResponse {
  issueId: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  priority: number;
  priorityLabel: string;
  priorityColor: string;
  confidence: ConfidenceLevel;
  recurrence: {
    isRecurring: boolean;
    count: number;
    windowDays: number;
    radiusKm: number;
    matchingIssueIds: string[];
  };
  explanation: PriorityFactor[];
}

export const apiService = {
  async getAllIssues(): Promise<Issue[]> {
    const response = await fetch(`${API_BASE}/issues`);
    if (!response.ok) throw new Error('Failed to fetch issues');
    return response.json();
  },

  async getIssueById(id: string): Promise<Issue> {
    const response = await fetch(`${API_BASE}/issues/${id}`);
    if (!response.ok) throw new Error('Failed to fetch issue');
    return response.json();
  },

  async createIssue(data: {
    title: string;
    description: string;
    category: string;
    severity: string;
    location: Location;
  }): Promise<Issue> {
    const response = await fetch(`${API_BASE}/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create issue');
    return response.json();
  },

  async updateIssueStatus(id: string, status: string): Promise<Issue> {
    const response = await fetch(`${API_BASE}/issues/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!response.ok) throw new Error('Failed to update issue');
    return response.json();
  },

  async voteIssue(id: string, upvote: boolean): Promise<Issue> {
    const response = await fetch(`${API_BASE}/issues/${id}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ upvote })
    });
    if (!response.ok) throw new Error('Failed to vote on issue');
    return response.json();
  },

  async getAnalytics(): Promise<Analytics> {
    const response = await fetch(`${API_BASE}/issues/analytics`);
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  },

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/health`);
      return response.ok;
    } catch (_) {
      return false;
    }
  },

  // Environmental API Methods
  async getHotspots(params?: { minCluster?: number; windowDays?: number }): Promise<EnvironmentalHotspot[]> {
    const query = new URLSearchParams();
    if (params?.minCluster) query.append('minCluster', params.minCluster.toString());
    if (params?.windowDays) query.append('windowDays', params.windowDays.toString());
    const queryString = query.toString() ? `?${query.toString()}` : '';

    const response = await fetch(`${API_BASE}/environmental/hotspots${queryString}`);
    if (!response.ok) throw new Error('Failed to fetch hotspots');
    return response.json();
  },

  async getEnvironmentalAnalytics(): Promise<EnvironmentalAnalyticsReport> {
    const response = await fetch(`${API_BASE}/environmental/analytics`);
    if (!response.ok) throw new Error('Failed to fetch environmental analytics');
    return response.json();
  },

  async getIssuePriorityExplanation(id: string): Promise<PriorityExplanationResponse> {
    const response = await fetch(`${API_BASE}/environmental/issues/${id}/explanation`);
    if (!response.ok) throw new Error('Failed to fetch priority explanation');
    return response.json();
  },

  async createEnvironmentalIssue(data: {
    title: string;
    description?: string;
    category: string;
    severity: string;
    location?: Location;
    source?: string;
  }): Promise<Issue> {
    const response = await fetch(`${API_BASE}/environmental/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.errors?.join(', ') || 'Failed to create environmental issue');
    }
    return response.json();
  },

  async addEvidence(id: string, evidenceData: {
    type: string;
    source: string;
    description?: string;
    sourceAttribution?: string;
  }): Promise<{ message: string; evidence: EvidenceRecord; issue: Issue }> {
    const response = await fetch(`${API_BASE}/environmental/issues/${id}/evidence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(evidenceData)
    });
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.errors?.join(', ') || 'Failed to attach evidence');
    }
    return response.json();
  }
};
