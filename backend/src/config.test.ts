import { describe, expect, it } from 'vitest';
import { dbSettings, loadConfig, studioAccounts } from './config.ts';
import { schemaStatements } from './db/migrate.ts';

describe('database settings', () => {
  it('reads a connection URL, decoding the password', () => {
    expect(dbSettings({ DATABASE_URL: 'mysql://web:p%40ss%3Aw0rd@db.example.com:3307/site_db?ssl=true' })).toEqual({
      host: 'db.example.com',
      port: 3307,
      user: 'web',
      password: 'p@ss:w0rd',
      database: 'site_db',
      ssl: true,
    });
  });

  it('reads separate variables under the names hosts use, and lets them override the URL', () => {
    expect(dbSettings({ MYSQLHOST: 'h', MYSQLPORT: '3310', MYSQLUSER: 'u', MYSQLPASSWORD: 'p', MYSQLDATABASE: 'd' })).toMatchObject({
      host: 'h',
      port: 3310,
      user: 'u',
      password: 'p',
      database: 'd',
    });
    expect(dbSettings({ MYSQL_HOST: 'h2', MYSQL_USER: 'u2', MYSQL_DATABASE: 'd2' })).toMatchObject({ host: 'h2', user: 'u2', database: 'd2' });
    expect(dbSettings({ DATABASE_URL: 'mysql://a:b@url-host/url-db', DB_HOST: 'localhost', DB_SSL: 'false' })).toMatchObject({
      host: 'localhost',
      user: 'a',
      database: 'url-db',
      ssl: false,
    });
  });

  it('defaults to nothing configured, and rejects other databases', () => {
    expect(dbSettings({})).toMatchObject({ host: '', user: '', port: 3306 });
    expect(() => dbSettings({ DATABASE_URL: 'postgres://u:p@h/d' })).toThrow(/MySQL URL/);
    expect(() => dbSettings({ DB_PORT: 'abc' })).toThrow(/port/);
  });

  it('creates tables on start-up unless switched off, and reads the studio accounts', () => {
    expect(loadConfig({}).autoMigrate).toBe(true);
    expect(loadConfig({ DB_AUTO_MIGRATE: 'false' }).autoMigrate).toBe(false);
    expect(loadConfig({}).studioAdmins).toEqual([]);
    expect(loadConfig({ STUDIO_ADMIN_USERNAME: ' Nag@Example.com ', STUDIO_ADMIN_PASSWORD: 'x' }).studioAdmins).toEqual([
      { username: 'nag@example.com', password: 'x' },
    ]);
  });

  it('reads numbered extra studio accounts in number order', () => {
    const env = {
      STUDIO_ADMIN_10_USERNAME: 'ten',
      STUDIO_ADMIN_10_PASSWORD: 'p10',
      STUDIO_ADMIN_USERNAME: 'first',
      STUDIO_ADMIN_PASSWORD: 'p1',
      STUDIO_ADMIN_2_USERNAME: ' Admin ',
      STUDIO_ADMIN_2_PASSWORD: ' #kept as typed ',
      STUDIO_ADMIN_3_USERNAME: '',
      STUDIO_ADMIN_3_PASSWORD: 'no name, skipped',
    };
    expect(studioAccounts(env)).toEqual([
      { username: 'first', password: 'p1' },
      { username: 'admin', password: ' #kept as typed ' },
      { username: 'ten', password: 'p10' },
    ]);
    expect(studioAccounts({ STUDIO_ADMIN_2_USERNAME: 'admin' })).toEqual([{ username: 'admin', password: '' }]);
  });
});

it('ships a schema of exactly the three blog tables, each created only if missing', async () => {
  const statements = await schemaStatements();
  expect(statements).toHaveLength(3);
  expect(statements.map((s) => /CREATE TABLE IF NOT EXISTS (\w+)/.exec(s)?.[1])).toEqual(['admin_users', 'blogs', 'blog_images']);
});
