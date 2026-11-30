/**
 * Prints the SQL that creates a studio account (or resets its password), for pasting into
 * phpMyAdmin's SQL tab when there is no terminal on the server:
 *   npm run admin:sql -w backend -- <username>
 * The password is asked for on the terminal and only its bcrypt hash is printed.
 */
import { createInterface } from 'node:readline';
import bcrypt from 'bcryptjs';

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
if (!username || !/^[a-z0-9._@+-]{3,255}$/.test(username)) {
  console.error('Usage: npm run admin:sql -w backend -- <username>   (letters, digits, . _ @ + -)');
  process.exit(1);
}
const password = process.env.STUDIO_ADMIN_PASSWORD ?? (await askHidden(`Password for ${username}: `));
if (password.length < 12) {
  console.error('Use a password of at least 12 characters.');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 12);
console.log('\n-- Paste into phpMyAdmin > your database > SQL, then Go:');
console.log(
  `INSERT INTO admin_users (username, password_hash, is_active) VALUES ('${username}', '${hash}', 1)\n  ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1;`,
);
