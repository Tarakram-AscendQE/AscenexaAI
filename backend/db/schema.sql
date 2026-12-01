-- AscenexaAI blog database schema (MySQL 8 / MariaDB 10.6+).
-- The admin_users and blogs tables match the previous site's blog, so an existing database can be reused as is.
-- Apply once with `npm run db:migrate -w backend` (safe to re-run: it only creates what is missing).

CREATE TABLE IF NOT EXISTS admin_users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  blog_id         INT AUTO_INCREMENT PRIMARY KEY,
  author_id       INT NULL,
  title           VARCHAR(500) NOT NULL,
  slug            VARCHAR(500) NOT NULL UNIQUE,
  excerpt         TEXT NULL,
  -- TipTap (ProseMirror) JSON document; the topic and article type are stored inside it.
  content         LONGTEXT NOT NULL,
  -- An uploaded image URL (older rows may hold a data: URL, hence LONGTEXT).
  cover_image_url LONGTEXT NULL,
  -- JSON array of strings.
  tags            LONGTEXT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_author_id (author_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Uploaded article images, served at /uploads/blogs/<filename>. Kept in the database so they survive
-- redeploys on hosts that rebuild the app's disk each time (GoDaddy Node.js Hosting).
CREATE TABLE IF NOT EXISTS blog_images (
  image_id      INT AUTO_INCREMENT PRIMARY KEY,
  filename      VARCHAR(255) NOT NULL UNIQUE,
  content_type  VARCHAR(50)  NOT NULL,
  size          INT UNSIGNED NOT NULL,
  data          LONGBLOB     NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
