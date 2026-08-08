export interface LevelTest {
  name: string;
  input?: unknown;
  expected?: unknown;
  forbidden?: string[];
}

export interface VisualAction {
  type: string;
  arg?: unknown;
}

export interface LevelContent {
  slug: string;
  order: number;
  title: string;
  theme: string;
  format: 'console' | 'function' | 'visual';
  language: string;
  instructions: string;
  starterCode: string;
  solution: string;
  functionName?: string;
  visibleTests: LevelTest[];
  hiddenTests: LevelTest[];
  expectedOutput?: string[];
  hints: string[];
  xp: number;
  reward: { title?: string; icon?: string; badge?: string };
}

export interface TrackContent {
  key: string;
  title: string;
  language: string;
  description: string;
  levels: LevelContent[];
}
