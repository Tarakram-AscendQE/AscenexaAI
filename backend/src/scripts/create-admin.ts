/**
 * Creates a studio account, or resets its password if it exists. Run when the database is ready:
 *   npm run admin:create -w backend -- <username>
 * The password is asked for on the terminal (not echoed, not stored in shell history), or read from
 * STUDIO_ADMIN_PASSWORD for automated setups.
 */
import '../load-env.ts';
import { createInterface } from 'node:readline';
import bcrypt from 'bcryptjs';
import { loadConfig } from '../config.ts';
import { createPool } from '../db/pool.ts';
import { mysqlUserRepository } from '../blogs/repository.ts';

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void };
    out._writeToOutput = (s: string) => {
      if (s.includes(question)) process.stdout.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const username = process.argv[2]?.trim().toLowerCase();
if (!username) {
  console.error('Usage: npm run admin:create -w backend -- <username>');
  process.exit(1);
}
const pool = createPool(loadConfig());
if (!pool) {
  console.error('DB_HOST and DB_USER are not set. Configure the database in backend/.env first.');
  process.exit(1);
}
const password = process.env.STUDIO_ADMIN_PASSWORD ?? (await askHidden(`Password for ${username}: `));
if (password.length < 12) {
  console.error('Use a password of at least 12 characters.');
  process.exit(1);
}
try {
  await mysqlUserRepository(pool).upsert(username, await bcrypt.hash(password, 12));
  console.log(`Studio account "${username}" is ready.`);
} finally {
  await pool.end();
}
