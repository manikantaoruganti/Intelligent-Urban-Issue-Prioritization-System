import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.env.DATA_FILE)
  : path.resolve(__dirname, '../data/issues.json');
export const DATA_DIR = path.dirname(DATA_FILE);

// Ensure the data directory exists at module load.
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/**
 * Load all issues from the JSON store.
 * Returns [] if the file is missing, malformed, or unparseable.
 * Safe against corrupted JSON and non-array root structures.
 */
export function loadIssues() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      console.warn('Primary data file did not contain a JSON array. Returning empty list.');
    }
  } catch (primaryError) {
    const tmpFile = DATA_FILE + '.tmp';
    try {
      if (fs.existsSync(tmpFile)) {
        console.warn('Primary data file unreadable; recovering from temp file.');
        const raw = fs.readFileSync(tmpFile, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          try { fs.renameSync(tmpFile, DATA_FILE); } catch (_) { /* ignore best-effort */ }
          return parsed;
        }
      }
    } catch (backupError) {
      console.error('Temp-file recovery also failed:', backupError.message);
    }
    console.error('Error loading issues:', primaryError.message);
  }
  return [];
}

/**
 * Persist the complete issue list to the JSON store.
 *
 * Validates array structure and issue item records before writing.
 * Writes to a temp file first, then renames it over the primary file.
 * Cleans up temp file on failure.
 *
 * @param {Array} issues - Array of issue objects
 * @throws {Error} If validation, write, or rename fails.
 */
export function saveIssues(issues) {
  if (!Array.isArray(issues)) {
    throw new Error('Persistence validation error: issues payload must be an Array');
  }

  // Validate basic shape of stored issues
  for (let i = 0; i < issues.length; i++) {
    const item = issues[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error(`Persistence validation error: item at index ${i} is not a valid object`);
    }
    if (!item.id || typeof item.id !== 'string') {
      throw new Error(`Persistence validation error: item at index ${i} is missing a string 'id'`);
    }
  }

  const tmpFile = DATA_FILE + '.tmp';
  try {
    const content = JSON.stringify(issues, null, 2);
    fs.writeFileSync(tmpFile, content, 'utf-8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (error) {
    console.error('Error saving issues:', error.message);
    // Cleanup temporary file on write or rename failure
    try {
      if (fs.existsSync(tmpFile)) {
        fs.unlinkSync(tmpFile);
      }
    } catch (_) { /* ignore cleanup error */ }
    throw new Error('Failed to persist issue data safely');
  }
}

