import { v4 as uuidv4 } from 'uuid';
import { PriorityEngine } from '../services/priorityEngine.js';
import { loadIssues, saveIssues } from '../services/persistence.js';
import { calculateEnvironmentalPriority } from '../services/environmentalScoring.js';
import { isEnvironmentalCategory } from '../services/environmentalDomain.js';

const priorityEngine = new PriorityEngine();

function enrichIssue(issue, allIssues) {
  const cat = issue.environmentalCategory || issue.category;
  if (isEnvironmentalCategory(cat) || issue.evidence || issue.environmentalCategory) {
    const envResult = calculateEnvironmentalPriority(issue, allIssues);
    return {
      ...issue,
      priority: envResult.priority,
      priorityLabel: envResult.priorityLabel,
      priorityColor: envResult.priorityColor,
      priorityExplanation: envResult.explanation,
      confidence: envResult.confidence,
      isRecurring: envResult.recurrence.isRecurring
    };
  }

  const priority = priorityEngine.calculatePriority(issue, allIssues);
  return {
    ...issue,
    priority,
    priorityLabel: priorityEngine.getPriorityLabel(priority),
    priorityColor: priorityEngine.getPriorityColor(priority)
  };
}

export const getAllIssues = (req, res) => {
  try {
    const issues = loadIssues();
    const enriched = issues.map(issue => enrichIssue(issue, issues));
    // Stable sort by priority descending, then createdAt descending, then ID ascending
    const sorted = [...enriched].sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      if (timeB !== timeA) return timeB - timeA;
      return (a.id || '').localeCompare(b.id || '');
    });
    res.json(sorted);
  } catch (error) {
    console.error('Error in getAllIssues:', error);
    res.status(500).json({ error: 'Failed to retrieve issues' });
  }
};

export const getIssueById = (req, res) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid issue ID parameter' });
    }

    const issues = loadIssues();
    const issue = issues.find(i => i.id === id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json(enrichIssue(issue, issues));
  } catch (error) {
    console.error('Error in getIssueById:', error);
    res.status(500).json({ error: 'Failed to retrieve issue' });
  }
};

export const createIssue = (req, res) => {
  try {
    const { title, description, category, severity, location } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: 'title is required and must be a non-empty string' });
    }
    if (!category || typeof category !== 'string') {
      return res.status(400).json({ error: 'category is required' });
    }
    if (!severity || typeof severity !== 'string') {
      return res.status(400).json({ error: 'severity is required' });
    }

    const cleanTitle = title.trim().slice(0, 200);
    const cleanDesc = typeof description === 'string' ? description.trim().slice(0, 2000) : '';

    let cleanLocation = { latitude: 0, longitude: 0 };
    if (location && typeof location.latitude === 'number' && typeof location.longitude === 'number') {
      if (!Number.isNaN(location.latitude) && !Number.isNaN(location.longitude)) {
        cleanLocation = { latitude: location.latitude, longitude: location.longitude };
      }
    }

    const newIssue = {
      id: uuidv4(),
      title: cleanTitle,
      description: cleanDesc,
      category: category.trim().toLowerCase(),
      severity: severity.trim().toLowerCase(),
      location: cleanLocation,
      status: 'reported',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      votes: 0
    };

    const issues = loadIssues();
    issues.push(newIssue);
    saveIssues(issues);

    const enriched = enrichIssue(newIssue, issues);
    res.status(201).json(enriched);
  } catch (error) {
    console.error('Error in createIssue:', error);
    res.status(500).json({ error: 'Failed to create issue' });
  }
};

export const updateIssueStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid issue ID parameter' });
    }
    if (!['reported', 'in-progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const issues = loadIssues();
    const issue = issues.find(i => i.id === id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    issue.status = status;
    issue.updatedAt = new Date().toISOString();

    if (status === 'resolved') {
      issue.resolvedAt = new Date().toISOString();
    } else {
      delete issue.resolvedAt;
    }

    saveIssues(issues);

    const enriched = enrichIssue(issue, issues);
    res.json(enriched);
  } catch (error) {
    console.error('Error in updateIssueStatus:', error);
    res.status(500).json({ error: 'Failed to update issue status' });
  }
};

export const voteIssue = (req, res) => {
  try {
    const { id } = req.params;
    const { upvote } = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid issue ID parameter' });
    }

    const isUpvote = upvote !== false; // default to true if upvote is truthy/omitted

    const issues = loadIssues();
    const issue = issues.find(i => i.id === id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    if (isUpvote) {
      issue.votes = (typeof issue.votes === 'number' ? issue.votes : 0) + 1;
    } else {
      issue.votes = Math.max(0, (typeof issue.votes === 'number' ? issue.votes : 0) - 1);
    }

    issue.updatedAt = new Date().toISOString();
    saveIssues(issues);

    const enriched = enrichIssue(issue, issues);
    res.json(enriched);
  } catch (error) {
    console.error('Error in voteIssue:', error);
    res.status(500).json({ error: 'Failed to process vote' });
  }
};


export const getAnalytics = (req, res) => {
  try {
    const issues = loadIssues();

    const byCategory = {};
    const bySeverity = {};
    const byStatus = { reported: 0, 'in-progress': 0, resolved: 0 };

    issues.forEach(issue => {
      byCategory[issue.category] = (byCategory[issue.category] || 0) + 1;
      bySeverity[issue.severity] = (bySeverity[issue.severity] || 0) + 1;
      byStatus[issue.status] = (byStatus[issue.status] || 0) + 1;
    });

    const avgPriority = issues.length > 0
      ? issues.reduce((sum, i) => sum + priorityEngine.calculatePriority(i, issues), 0) / issues.length
      : 0;

    res.json({
      totalIssues: issues.length,
      byCategory,
      bySeverity,
      byStatus,
      avgPriority: Math.round(avgPriority),
      resolved: byStatus.resolved,
      resolveRate: issues.length > 0 ? Math.round((byStatus.resolved / issues.length) * 100) : 0
    });
  } catch (error) {
    console.error('Error in getAnalytics:', error);
    res.status(500).json({ error: 'Failed to compute analytics' });
  }
};

