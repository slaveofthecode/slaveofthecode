import type { Content } from "@portfolio/content";

/** A retrievable piece of the CV. */
export interface RagChunk {
  id: string;
  section: string;
  title: string;
  content: string;
}

export interface RagHit extends RagChunk {
  score: number;
}

/** Vector store abstraction (ADR-0006). */
export interface RagStore {
  retrieve(query: number[], limit: number): RagHit[];
  /** Loads a single chunk by id (e.g. the always-grounded profile chunk). */
  getChunk(id: string): RagHit | null;
}

/** Cosine similarity between two equal-length vectors. */
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function joinLines(lines: (string | undefined | null)[]): string {
  return lines
    .filter((line): line is string => Boolean(line?.trim()))
    .join("\n");
}

/**
 * Splits the validated CV into retrievable chunks (one per logical fact: profile,
 * each role, each skill group, each now item, ...). Deterministic.
 */
export function buildChunks(content: Content): RagChunk[] {
  const chunks: RagChunk[] = [];
  const { profile } = content;

  chunks.push({
    id: "profile",
    section: "profile",
    title: profile.name,
    content: joinLines([
      `${profile.name} — ${profile.headline}`,
      `Location: ${profile.location}`,
      profile.email ? `Email: ${profile.email}` : null,
      profile.phone ? `Phone: ${profile.phone}` : null,
      `Experience: ${profile.yearsOfExperience}`,
      `English level: ${profile.englishLevel}`,
      profile.summary,
      profile.links.length > 0
        ? `Links: ${profile.links.map((link) => `${link.label}: ${link.url}`).join(", ")}`
        : null,
    ]),
  });

  for (const job of content.experience) {
    chunks.push({
      id: `experience:${job.id}`,
      section: "experience",
      title: `${job.role} @ ${job.company}`,
      content: joinLines([
        `${job.role} at ${job.company}${job.location ? ` (${job.location})` : ""}`,
        `Dates: ${job.startDate} - ${job.endDate ?? "present"}`,
        job.summary,
        job.highlights.length > 0
          ? `Highlights:\n- ${job.highlights.join("\n- ")}`
          : null,
        job.projects?.length
          ? `Projects:\n${job.projects
              .map((project) =>
                joinLines([
                  project.name.trim() ? project.name : null,
                  project.highlights.length > 0
                    ? `- ${project.highlights.join("\n- ")}`
                    : null,
                  project.tech.length > 0
                    ? `Tech: ${project.tech.join(", ")}`
                    : null,
                ]),
              )
              .join("\n\n")}`
          : null,
      ]),
    });
  }

  for (const group of content.skills) {
    chunks.push({
      id: `skills:${group.id}`,
      section: "skills",
      title: group.name,
      content: `Skills — ${group.name}: ${group.items.join(", ")}`,
    });
  }

  if (content.languages.length > 0) {
    chunks.push({
      id: "languages",
      section: "languages",
      title: "Languages",
      content: `Languages: ${content.languages.map((l) => `${l.name} (${l.level})`).join(", ")}`,
    });
  }

  for (const edu of content.education) {
    chunks.push({
      id: `education:${edu.id}`,
      section: "education",
      title: edu.title,
      content: joinLines([
        `${edu.title} — ${edu.institution}`,
        `Dates: ${edu.startDate} - ${edu.endDate ?? "present"}`,
      ]),
    });
  }

  for (const cert of content.certifications) {
    chunks.push({
      id: `certifications:${cert.id}`,
      section: "certifications",
      title: cert.name,
      content: joinLines([
        `Certification: ${cert.name}`,
        cert.issuer ? `Issuer: ${cert.issuer}` : null,
        cert.date ? `Date: ${cert.date}` : null,
      ]),
    });
  }

  for (const item of content.now) {
    chunks.push({
      id: `now:${item.id}`,
      section: "now",
      title: item.title,
      content: joinLines([
        `What I'm working on now — ${item.title} (${item.kind}, ${item.progress}% ${item.status})`,
        item.description,
        item.tags.length > 0 ? `Tags: ${item.tags.join(", ")}` : null,
      ]),
    });
  }

  for (const project of content.personalProjects) {
    chunks.push({
      id: `personal-project:${project.id}`,
      section: "personal-projects",
      title: project.name,
      content: joinLines([
        `Personal project — ${project.name}`,
        project.description,
        project.tech.length > 0 ? `Tech: ${project.tech.join(", ")}` : null,
        `Repository: ${project.repoUrl}`,
        project.productionUrl ? `Live: ${project.productionUrl}` : null,
      ]),
    });
  }

  return chunks;
}
