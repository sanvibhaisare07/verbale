import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import existing words from backup if available
const backupPath = path.resolve('C:/Users/acer/Downloads/verbale-backup-2026-11-07.json');
let initialWords = [];
if (fs.existsSync(backupPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    if (raw.data && raw.data.words) {
      initialWords = raw.data.words;
    }
  } catch (err) {
    console.warn("Could not read backup file:", err.message);
  }
}

console.log(`Loaded ${initialWords.length} initial words from backup.`);
