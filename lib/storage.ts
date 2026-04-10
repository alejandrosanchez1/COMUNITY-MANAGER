import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readJsonFile<T>(filename: string): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    if (filename === 'business.json') {
      const defaultBusiness = {
        profileUrl: '',
        businessName: '',
        description: '',
        niche: '',
        targetAudience: '',
        communicationTone: 'professional',
        keywords: [],
        brandColors: { primary: '#e4c69a', secondary: '#1a1a2e' },
        activeSocialNetworks: [],
        competitors: [],
        updatedAt: '',
      };
      writeJsonFile(filename, defaultBusiness);
      return defaultBusiness as T;
    }
    writeJsonFile(filename, []);
    return [] as T;
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as T;
}

export function writeJsonFile<T>(filename: string, data: T): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
