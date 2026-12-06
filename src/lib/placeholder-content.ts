import type { GithubRepository } from "@/lib/github";
import type { Member } from "@/components/members";

export const PLACEHOLDER_MEMBERS: Member[] = [
  { login: "alex-rivera", name: "Alex Rivera", location: "Manila, PH", position: "Founder", avatarUrl: "", url: "https://github.com" },
  { login: "mika-santos", name: "Mika Santos", location: "Cebu, PH", position: "Product Designer", avatarUrl: "", url: "https://github.com" },
  { login: "jun-reyes", name: "Jun Reyes", location: "Davao, PH", position: "Full-stack Developer", avatarUrl: "", url: "https://github.com" },
  { login: "sam-cruz", name: "Sam Cruz", location: "Remote", position: "Mobile Developer", avatarUrl: "", url: "https://github.com" },
];

export const PLACEHOLDER_REPOSITORIES: GithubRepository[] = [
  { fullName: "polsar-studio/helpdesk-copilot", description: "An AI copilot for support teams that reads tickets, finds patterns and drafts replies for review.", url: "https://github.com", language: "TypeScript", topics: ["agents", "support", "nextjs"] },
  { fullName: "polsar-studio/askdocs", description: "A web app that answers questions about your company docs, with sources for every answer.", url: "https://github.com", language: "Ruby", topics: ["rails", "rag", "search"] },
  { fullName: "polsar-studio/meeting-notes", description: "Turns recorded meetings into summaries, decisions and follow-up tasks.", url: "https://github.com", language: "TypeScript", topics: ["nestjs", "transcription", "llm"] },
  { fullName: "polsar-studio/invoice-reader", description: "Reads invoices and receipts, extracts the line items and syncs them to your books.", url: "https://github.com", language: "Ruby", topics: ["rails", "ocr", "automation"] },
];
