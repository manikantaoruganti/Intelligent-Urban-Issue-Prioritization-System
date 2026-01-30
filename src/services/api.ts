const API_BASE = 'http://localhost:3001/api';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: 'road-damage' | 'cleanliness' | 'water-issue' | 'traffic' | 'public-safety';
  severity: 'critical' | 'high' | 'medium' | 'low';
  location: Location;
  status: 'reported' | 'in-progress' | 'resolved';
  createdAt: string;
  updatedAt: string;
  votes: number;
  priority: number;
  priorityLabel: string;
  priorityColor: string;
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
  }
};
