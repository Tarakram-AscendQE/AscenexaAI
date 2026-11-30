/**
 * Storage for articles and studio accounts. MySQL in production; an in-memory version for local
 * development (BLOG_STORE=memory) and for the tests. Both behave the same way.
 */
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { toBlog } from './content.ts';
import type { Blog, BlogFilters, BlogRecord, BlogRow } from './types.ts';

export interface AdminUser {
  user_id: number;
  username: string;
  password_hash: string;
  is_active: boolean;
}

export interface BlogRepository {
  list(filters: BlogFilters): Promise<Blog[]>;
  findById(id: number): Promise<Blog | null>;
  findBySlug(slug: string): Promise<Blog | null>;
  slugExists(slug: string, excludeId?: number): Promise<boolean>;
  create(record: BlogRecord, authorId: number | null): Promise<Blog>;
  update(id: number, record: BlogRecord): Promise<Blog | null>;
  remove(id: number): Promise<boolean>;
}

export interface UserRepository {
  findByUsername(username: string): Promise<AdminUser | null>;
  /** Creates the account, or resets its password and reactivates it if it exists. */
  upsert(username: string, passwordHash: string): Promise<void>;
}

const matchesFilters = (b: Blog, { topic, type }: BlogFilters) =>
  (!topic || b.topic.toLowerCase() === topic.toLowerCase()) && (!type || b.type.toLowerCase() === type.toLowerCase());

// ---- MySQL ------------------------------------------------------------------

const SELECT = `
  SELECT b.blog_id, b.author_id, b.title, b.slug, b.excerpt, b.content, b.cover_image_url, b.tags,
         b.created_at, b.updated_at, b.published_at, u.username AS author_name
  FROM blogs b
  LEFT JOIN admin_users u ON b.author_id = u.user_id`;

type Row = BlogRow & RowDataPacket;

export function mysqlBlogRepository(pool: Pool): BlogRepository {
  const one = async (where: string, value: string | number) => {
    const [rows] = await pool.execute<Row[]>(`${SELECT} WHERE ${where} LIMIT 1`, [value]);
    return rows[0] ? toBlog(rows[0]) : null;
  };
  return {
    async list(filters) {
      const params: string[] = [];
      let sql = SELECT;
      if (filters.search) {
        const term = `%${filters.search.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`;
        sql += ' WHERE (LOWER(b.title) LIKE ? OR LOWER(b.slug) LIKE ? OR LOWER(b.excerpt) LIKE ?)';
        params.push(term, term, term);
      }
      sql += ' ORDER BY b.created_at DESC, b.blog_id DESC';
      const [rows] = await pool.execute<Row[]>(sql, params);
      return rows.map(toBlog).filter((b) => matchesFilters(b, filters));
    },
    findById: (id) => one('b.blog_id = ?', id),
    findBySlug: (slug) => one('b.slug = ?', slug),
    async slugExists(slug, excludeId) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        excludeId ? 'SELECT 1 FROM blogs WHERE slug = ? AND blog_id <> ? LIMIT 1' : 'SELECT 1 FROM blogs WHERE slug = ? LIMIT 1',
        excludeId ? [slug, excludeId] : [slug],
      );
      return rows.length > 0;
    },
    async create(r, authorId) {
      const now = new Date();
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO blogs (author_id, title, slug, excerpt, content, cover_image_url, tags, created_at, updated_at, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [authorId, r.title, r.slug, r.excerpt, r.content, r.cover_image_url, r.tags, now, now, now],
      );
      return (await one('b.blog_id = ?', res.insertId))!;
    },
    async update(id, r) {
      const [res] = await pool.execute<ResultSetHeader>(
        'UPDATE blogs SET title = ?, slug = ?, excerpt = ?, content = ?, cover_image_url = ?, tags = ?, updated_at = ? WHERE blog_id = ?',
        [r.title, r.slug, r.excerpt, r.content, r.cover_image_url, r.tags, new Date(), id],
      );
      return res.affectedRows ? one('b.blog_id = ?', id) : null;
    },
    async remove(id) {
      const [res] = await pool.execute<ResultSetHeader>('DELETE FROM blogs WHERE blog_id = ?', [id]);
      return res.affectedRows > 0;
    },
  };
}

export function mysqlUserRepository(pool: Pool): UserRepository {
  return {
    async findByUsername(username) {
      const [rows] = await pool.execute<({ user_id: number | string; username: string; password_hash: string; is_active: number | boolean } & RowDataPacket)[]>(
        'SELECT user_id, username, password_hash, is_active FROM admin_users WHERE LOWER(username) = LOWER(?) LIMIT 1',
        [username],
      );
      const u = rows[0];
      return u ? { user_id: Number(u.user_id), username: u.username, password_hash: u.password_hash, is_active: Boolean(u.is_active) } : null;
    },
    async upsert(username, passwordHash) {
      await pool.execute(
        'INSERT INTO admin_users (username, password_hash, is_active) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1',
        [username, passwordHash],
      );
    },
  };
}

// ---- In memory (development and tests) --------------------------------------

export function memoryRepositories(): { blogs: BlogRepository; users: UserRepository } {
  const rows: BlogRow[] = [];
  const users: AdminUser[] = [];
  let nextBlog = 1;
  let clock = 0;
  // Strictly increasing timestamps keep the newest-first order stable within one millisecond.
  const stamp = () => new Date(Math.max(Date.now(), clock + 1));
  const withAuthor = (r: BlogRow) => toBlog({ ...r, author_name: users.find((u) => u.user_id === r.author_id)?.username ?? null });

  const blogs: BlogRepository = {
    list(filters) {
      const q = filters.search?.toLowerCase();
      const found = rows
        .filter((r) => !q || [r.title, r.slug, r.excerpt ?? ''].some((v) => v.toLowerCase().includes(q)))
        .map(withAuthor)
        .filter((b) => matchesFilters(b, filters))
        .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.blog_id - a.blog_id);
      return Promise.resolve(found);
    },
    findById: (id) => Promise.resolve(rows.find((r) => r.blog_id === id) ? withAuthor(rows.find((r) => r.blog_id === id)!) : null),
    findBySlug: (slug) => Promise.resolve(rows.find((r) => r.slug === slug) ? withAuthor(rows.find((r) => r.slug === slug)!) : null),
    slugExists: (slug, excludeId) => Promise.resolve(rows.some((r) => r.slug === slug && r.blog_id !== excludeId)),
    create(r, authorId) {
      const now = stamp();
      clock = now.getTime();
      const row: BlogRow = { blog_id: nextBlog++, author_id: authorId, ...r, created_at: now, updated_at: now, published_at: now };
      rows.push(row);
      return Promise.resolve(withAuthor(row));
    },
    update(id, r) {
      const row = rows.find((x) => x.blog_id === id);
      if (!row) return Promise.resolve(null);
      Object.assign(row, r, { updated_at: new Date() });
      return Promise.resolve(withAuthor(row));
    },
    remove(id) {
      const i = rows.findIndex((r) => r.blog_id === id);
      if (i >= 0) rows.splice(i, 1);
      return Promise.resolve(i >= 0);
    },
  };

  const userRepo: UserRepository = {
    findByUsername: (username) => Promise.resolve(users.find((u) => u.username.toLowerCase() === username.toLowerCase()) ?? null),
    upsert(username, passwordHash) {
      const u = users.find((x) => x.username.toLowerCase() === username.toLowerCase());
      if (u) Object.assign(u, { password_hash: passwordHash, is_active: true });
      else users.push({ user_id: users.length + 1, username, password_hash: passwordHash, is_active: true });
      return Promise.resolve();
    },
  };

  return { blogs, users: userRepo };
}
