/**
 * Blog data shapes. The database schema (db/schema.sql) is the one the previous site used, so an
 * existing `blogs` table works unchanged: the article body is TipTap (ProseMirror) JSON stored as
 * text, and the topic and article type live inside that JSON as `topic` and `blogType`.
 */

/** A TipTap / ProseMirror document node. */
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
  /** Stored on the root node only. */
  topic?: string;
  blogType?: string;
}

/** A row of the `blogs` table as the driver returns it. */
export interface BlogRow {
  // The driver may return numbers as strings (BIGINT, DECIMAL).
  blog_id: number | string;
  author_id: number | string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  tags: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  published_at: Date | string;
  author_name?: string | null;
}

/** An article as the API returns it. */
export interface Blog {
  blog_id: number;
  author_id: number | null;
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode;
  cover_image_url: string | null;
  tags: string[];
  topic: string;
  type: string;
  author_name: string;
  created_at: string;
  updated_at: string;
  published_at: string;
}

/** What is written to the `blogs` table on create or update. */
export interface BlogRecord {
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  tags: string;
}

export interface BlogFilters {
  search?: string;
  topic?: string;
  type?: string;
}
