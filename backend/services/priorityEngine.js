export class PriorityEngine {
  constructor() {
    this.categoryWeights = {
      'public-safety': 1.5,
      'infrastructure': 1.2,
      'cleanliness': 1.0,
      'utilities': 1.3,
      'traffic': 1.1
    };

    this.severityScores = {
      critical: 100,
      high: 75,
      medium: 50,
      low: 25
    };
  }

  calculatePriority(issue, allIssues = []) {
    let baseScore = this.severityScores[issue.severity] || 50;

    const categoryWeight = this.categoryWeights[issue.category] || 1.0;
    baseScore = baseScore * categoryWeight;

    const hoursOld = this.getHoursElapsed(issue.createdAt);
    const ageBoost = Math.min(hoursOld * 0.5, 30);
    baseScore += ageBoost;

    const similarIssues = allIssues.filter(
      i => i.category === issue.category &&
           i.status !== 'resolved' &&
           i.id !== issue.id
    ).length;

    const frequencyBoost = Math.min(similarIssues * 3, 25);
    baseScore += frequencyBoost;

    if (issue.status === 'resolved') {
      baseScore = 0;
    } else if (issue.status === 'in-progress') {
      baseScore = baseScore * 0.7;
    }

    return Math.min(Math.round(baseScore), 100);
  }

  getHoursElapsed(createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    return (now - created) / (1000 * 60 * 60);
  }

  getPriorityLabel(score) {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
  }

  getPriorityColor(score) {
    if (score >= 80) return 'red';
    if (score >= 60) return 'orange';
    if (score >= 40) return 'yellow';
    return 'green';
  }

  sortByPriority(issues) {
    return [...issues].sort((a, b) => b.priority - a.priority);
  }
}
