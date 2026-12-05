import type { GithubMember, GithubRepository } from "@/lib/github";

export const PLACEHOLDER_MEMBER_DETAILS = [
  { role: "Founder & AI engineer", location: "Manila, PH", focus: ["Agents", "LLM integration"] },
  { role: "Product designer", location: "Cebu, PH", focus: ["UX research", "Prototyping"] },
  { role: "Full-stack engineer", location: "Davao, PH", focus: ["Next.js", "Retrieval"] },
  { role: "ML engineer", location: "Remote", focus: ["Evals", "Fine-tuning"] },
];

export const PLACEHOLDER_MEMBERS: GithubMember[] = [
  { login: "alex-rivera", name: "Alex Rivera", bio: "Builds agents that do real work and know when to ask a human.", avatarUrl: "", url: "https://github.com" },
  { login: "mika-santos", name: "Mika Santos", bio: "Designs AI features people actually trust and understand.", avatarUrl: "", url: "https://github.com" },
  { login: "jun-reyes", name: "Jun Reyes", bio: "Ships the web apps, APIs and pipelines that hold everything together.", avatarUrl: "", url: "https://github.com" },
  { login: "sam-cruz", name: "Sam Cruz", bio: "Writes the evals that catch regressions before users do.", avatarUrl: "", url: "https://github.com" },
];

export const PLACEHOLDER_REPOSITORY_DETAILS = [
  { topics: ["agents", "typescript", "tool-use"], forks: 12, updated: "Updated 3 days ago" },
  { topics: ["rag", "python", "search"], forks: 8, updated: "Updated last week" },
  { topics: ["evals", "testing", "llm"], forks: 21, updated: "Updated 2 weeks ago" },
  { topics: ["nextjs", "streaming", "ui"], forks: 5, updated: "Updated last month" },
];

export const PLACEHOLDER_REPOSITORIES: GithubRepository[] = [
  { fullName: "polsar-studio/agent-kit", description: "A small toolkit for building agents with typed tools, retries and human approval steps.", url: "https://github.com", language: "TypeScript", stars: 248 },
  { fullName: "polsar-studio/cite-search", description: "Retrieval over your docs that answers with sources, not guesses.", url: "https://github.com", language: "Python", stars: 132 },
  { fullName: "polsar-studio/eval-bench", description: "Regression tests for prompts and models, runnable in CI.", url: "https://github.com", language: "TypeScript", stars: 97 },
  { fullName: "polsar-studio/stream-ui", description: "React components for streaming AI responses with tool calls and citations.", url: "https://github.com", language: "TypeScript", stars: 64 },
];
