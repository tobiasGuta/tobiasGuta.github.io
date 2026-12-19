export type ProjectCategory = 'security' | 'ai' | 'tools';

export interface RawGitHubProject {
  name: string;
  description: string | null;
  html_url: string;
  homepage?: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count?: number;
  forks_count?: number;
  updated_at?: string;
  fork?: boolean;
  archived?: boolean;
}

export interface GitHubProjectsPayload {
  owner?: string;
  source?: string;
  generated_at?: string;
  projects: RawGitHubProject[];
}

export interface WorkshopProject {
  name: string;
  category: ProjectCategory;
  statusDetail: string;
  language: string;
  description: string;
  githubUrl: string;
  homepageUrl?: string;
  topics: string[];
  stars: number;
  forks: number;
  updatedAt: string;
  updatedLabel: string;
}

const AI_TOPICS = new Set([
  'ai',
  'llm',
  'llms',
  'mcp',
  'model-context-protocol',
  'machine-learning',
  'deep-learning',
  'agents',
  'ai-agents',
  'genai',
]);

const SECURITY_TOPICS = new Set([
  'security',
  'cybersecurity',
  'infosec',
  'pentesting',
  'bug-bounty',
  'bugbounty',
  'recon',
  'reconnaissance',
  'appsec',
  'burp-suite',
  'burpsuite',
  'ctf',
  'forensics',
  'osint',
  'vulnerability',
  'exploitation',
  'red-team',
]);

const AI_PATTERN =
  /\b(ai|llm|llms|mcp|model context protocol|machine learning|neural|agent|agents|autonomous agent|copilot|gemini|openai|claude|codex|gpt)\b/i;

const SECURITY_PATTERN =
  /\b(security|recon|reconnaissance|pentest|pentesting|bug[- ]?bounty|vuln|vulnerability|exploit|burp|fuzz|fuzzer|fuzzing|scanner|scanning|interactsh|oob|out-of-band|audit|ctf|osint|subdomain|smuggl|cve|forensic|forensics|firmware|smb|samba|graphql|s3|proxy|sniffer|packet|siem|threat|malware|reverse[- ]engineering|hardening|payload|attack surface)\b/i;

export function safeExternalUrl(value: string | null | undefined): string {
  if (!value) return '';
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function formatUpdatedDate(isoValue: string | null | undefined): string {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function classifyProjectCategory(repo: RawGitHubProject): ProjectCategory {
  const topics = Array.isArray(repo.topics)
    ? repo.topics.map((t) => String(t).trim().toLowerCase())
    : [];

  if (topics.some((t) => AI_TOPICS.has(t))) {
    return 'ai';
  }
  if (topics.some((t) => SECURITY_TOPICS.has(t))) {
    return 'security';
  }

  const haystack = `${repo.name || ''} ${repo.description || ''} ${topics.join(' ')}`;

  if (AI_PATTERN.test(haystack)) {
    return 'ai';
  }
  if (SECURITY_PATTERN.test(haystack)) {
    return 'security';
  }
  return 'tools';
}

export function isMetaProfileRepo(repoName: string, owner?: string): boolean {
  if (!owner) return false;
  const normalizedName = repoName.trim().toLowerCase();
  const normalizedOwner = owner.trim().toLowerCase();
  return (
    normalizedName === normalizedOwner ||
    normalizedName === `${normalizedOwner}.github.io`
  );
}

export function normalizeWorkshopProjects(
  payload: GitHubProjectsPayload | RawGitHubProject[] | null | undefined
): WorkshopProject[] {
  if (!payload) return [];

  const owner = Array.isArray(payload) ? undefined : payload.owner;
  const rawList = Array.isArray(payload) ? payload : payload.projects;

  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter((repo) => {
      if (!repo || typeof repo.name !== 'string' || !repo.name.trim()) return false;
      if (repo.fork || repo.archived) return false;
      if (isMetaProfileRepo(repo.name, owner)) return false;
      return Boolean(safeExternalUrl(repo.html_url));
    })
    .sort((a, b) => {
      const timeA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
      const timeB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    })
    .map((repo) => {
      const updatedLabel = formatUpdatedDate(repo.updated_at);
      const stars = typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0;
      const forks = typeof repo.forks_count === 'number' ? repo.forks_count : 0;
      const topics = Array.isArray(repo.topics)
        ? repo.topics.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        : [];
      const homepageUrl = safeExternalUrl(repo.homepage);

      const statusParts = ['Public Repository'];
      if (updatedLabel) {
        statusParts.push(`Updated ${updatedLabel}`);
      }

      return {
        name: repo.name.trim(),
        category: classifyProjectCategory(repo),
        statusDetail: statusParts.join(' // '),
        language: repo.language && repo.language.trim() ? repo.language.trim() : 'Toolkit',
        description:
          repo.description && repo.description.trim()
            ? repo.description.trim()
            : 'Open-source repository synced automatically from GitHub.',
        githubUrl: safeExternalUrl(repo.html_url),
        ...(homepageUrl ? { homepageUrl } : {}),
        topics,
        stars,
        forks,
        updatedAt: repo.updated_at || '',
        updatedLabel,
      };
    });
}
