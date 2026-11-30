/** Blog data as the API (backend/src/blogs) sends it. */

/** A TipTap / ProseMirror document node: the article body. */
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
  topic?: string;
  blogType?: string;
}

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

/** What the studio sends to create or update an article. */
export interface BlogInput {
  title: string;
  excerpt: string;
  content: DocNode;
  cover_image_url: string | null;
  topic: string;
  type: string;
  tags?: string[];
}

export interface StudioSession {
  id: number;
  username: string;
  displayName: string;
  token: string;
}
