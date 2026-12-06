import type { GithubRepository } from "@/lib/github";
import type { Member } from "@/components/members";

export const PLACEHOLDER_MEMBERS: Member[] = [
  { id: "alex-rivera", name: "Alex Rivera", position: "Founder", avatarUrl: "", linkedinUrl: "", githubUrl: "", websiteUrl: "", tags: ["LLM Engineer", "Agentic Engineer", "Solutions Architect"] },
  { id: "mika-santos", name: "Mika Santos", position: "Product Designer", avatarUrl: "", linkedinUrl: "", githubUrl: "", websiteUrl: "", tags: ["Product Designer", "Conversation Designer"] },
  { id: "jun-reyes", name: "Jun Reyes", position: "Full-stack Developer", avatarUrl: "", linkedinUrl: "", githubUrl: "", websiteUrl: "", tags: ["Chatbot Developer", "LLM Engineer", "Backend Engineer"] },
  { id: "sam-cruz", name: "Sam Cruz", position: "Mobile Developer", avatarUrl: "", linkedinUrl: "", githubUrl: "", websiteUrl: "", tags: ["Mobile Developer"] },
];

export const PLACEHOLDER_REPOSITORIES: GithubRepository[] = [
  { fullName: "polsar-studio/helpdesk-copilot", description: "An AI copilot for support teams that reads tickets, finds patterns and drafts replies for review.", url: "https://github.com", language: "TypeScript", topics: ["agents", "support", "nextjs"] },
  { fullName: "polsar-studio/askdocs", description: "A web app that answers questions about your company docs, with sources for every answer.", url: "https://github.com", language: "Ruby", topics: ["rails", "rag", "search"] },
  { fullName: "polsar-studio/meeting-notes", description: "Turns recorded meetings into summaries, decisions and follow-up tasks.", url: "https://github.com", language: "TypeScript", topics: ["nestjs", "transcription", "llm"] },
  { fullName: "polsar-studio/invoice-reader", description: "Reads invoices and receipts, extracts the line items and syncs them to your books.", url: "https://github.com", language: "Ruby", topics: ["rails", "ocr", "automation"] },
];
