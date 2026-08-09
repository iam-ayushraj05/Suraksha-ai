import fs from 'fs';
import path from 'path';

export interface HistoryMessage {
  id: string;
  timestamp: number;
  from: {
    isLocal: boolean;
  };
  message: string;
}

export interface ConversationHistoryItem {
  id: string;
  title: string;
  topic: string;
  date: string;
  duration?: string;
  messages: HistoryMessage[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE_PATH = path.join(DATA_DIR, 'history.json');

// Ensure database file exists
function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
}

/**
 * Clean persistence abstraction.
 * To migrate to PostgreSQL / Supabase, simply replace the filesystem code
 * inside these functions with SQL or prisma/supabase queries.
 */
export async function getConversations(): Promise<ConversationHistoryItem[]> {
  ensureFile();
  try {
    const raw = fs.readFileSync(FILE_PATH, 'utf-8');
    return JSON.parse(raw) as ConversationHistoryItem[];
  } catch (error) {
    console.error('Failed to read conversation history database:', error);
    return [];
  }
}

export async function getConversationById(id: string): Promise<ConversationHistoryItem | null> {
  const list = await getConversations();
  return list.find((item) => item.id === id) || null;
}

export async function saveConversation(item: ConversationHistoryItem): Promise<ConversationHistoryItem> {
  ensureFile();
  const list = await getConversations();
  
  // Filter out any existing duplicate ID, then push new one
  const filteredList = list.filter((c) => c.id !== item.id);
  filteredList.unshift(item); // Add to the top of the history list

  fs.writeFileSync(FILE_PATH, JSON.stringify(filteredList, null, 2), 'utf-8');
  return item;
}

export async function deleteConversation(id: string): Promise<boolean> {
  ensureFile();
  const list = await getConversations();
  const filteredList = list.filter((item) => item.id !== id);
  if (filteredList.length === list.length) {
    return false; // not found
  }
  fs.writeFileSync(FILE_PATH, JSON.stringify(filteredList, null, 2), 'utf-8');
  return true;
}

export async function updateConversationTitle(id: string, newTitle: string): Promise<boolean> {
  ensureFile();
  const list = await getConversations();
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) {
    return false; // not found
  }
  list[index].title = newTitle;
  fs.writeFileSync(FILE_PATH, JSON.stringify(list, null, 2), 'utf-8');
  return true;
}
