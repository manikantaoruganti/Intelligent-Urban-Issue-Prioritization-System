import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PriorityEngine } from '../services/priorityEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../data/issues.json');
const priorityEngine = new PriorityEngine();

function loadIssues() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading issues:', error);
  }
  return [];
}

function saveIssues(issues) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(issues, null, 2));
  } catch (error) {
    console.error('Error saving issues:', error);
  }
}

function enrichIssue(issue, allIssues) {
  const priority = priorityEngine.calculatePriority(issue, allIssues);
  return {
    ...issue,
    priority,
    priorityLabel: priorityEngine.getPriorityLabel(priority),
    priorityColor: priorityEngine.getPriorityColor(priority)
  };
}

export const getAllIssues = (req, res) => {
  const issues = loadIssues();
  const enriched = issues.map(issue => enrichIssue(issue, issues));
  const sorted = priorityEngine.sortByPriority(enriched);
  res.json(sorted);
};

export const getIssueById = (req, res) => {
  const { id } = req.params;
  const issues = loadIssues();
  const issue = issues.find(i => i.id === id);

  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  res.json(enrichIssue(issue, issues));
};

export const createIssue = (req, res) => {
  const { title, description, category, severity, location } = req.body;

  if (!title || !category || !severity) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newIssue = {
    id: uuidv4(),
    title,
    description: description || '',
    category,
    severity,
    location: location || { latitude: 0, longitude: 0 },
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
};

export const updateIssueStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['reported', 'in-progress', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const issues = loadIssues();
  const issue = issues.find(i => i.id === id);

  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  issue.status = status;
  issue.updatedAt = new Date().toISOString();
  saveIssues(issues);

  const enriched = enrichIssue(issue, issues);
  res.json(enriched);
};

export const voteIssue = (req, res) => {
  const { id } = req.params;
  const { upvote } = req.body;

  const issues = loadIssues();
  const issue = issues.find(i => i.id === id);

  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  if (upvote) {
    issue.votes += 1;
  } else {
    issue.votes = Math.max(0, issue.votes - 1);
  }

  issue.updatedAt = new Date().toISOString();
  saveIssues(issues);

  const enriched = enrichIssue(issue, issues);
  res.json(enriched);
};

export const getAnalytics = (req, res) => {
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
};
