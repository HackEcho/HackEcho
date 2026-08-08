const SLURS: string[] = [
  'fuck', 'fucking', 'fucker', 'fucked', 'shit', 'bitch', 'asshole', 'bastard', 'cunt',
  'dick', 'dumbass', 'douche', 'piss', 'pussy', 'retard', 'nigger', 'nigga', 'faggot',
  'fag', 'tranny', 'whore', 'slut', 'rape', 'rapist', 'pedo', 'pedophile', 'kill yourself',
  'kys', 'skank', 'twat', 'wanker', 'bollocks', 'jackass', 'motherfucker',
];

function censorWord(word: string, match: string): string {
  return match[0] + '*'.repeat(Math.max(1, match.length - 1));
}

export function filterText(text: string): string {
  let out = text;

  const lower = text.toLowerCase();
  for (const slur of SLURS) {
    const re = new RegExp(`(^|[^a-z0-9])(${slur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})([^a-z0-9]|$)`, 'gi');
    out = out.replace(re, (_all, pre, match, post) => `${pre}${censorWord(slur, match)}${post}`);
  }

  // Collapse long runs of the same character (spammy / desperate noise).
  out = out.replace(/(.)\1{7,}/g, (m) => m[0] + '…'.repeat(Math.min(6, m.length - 1)));

  return out;
}
