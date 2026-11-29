#!/usr/bin/env node
// Generates an ADMIN_PASSWORD_HASH value for the admin panel.
// Usage: npm run hash-password             (prompts for the password)
//        npm run hash-password -- "secret" (non-interactive)
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";

const N = 16384;

async function ask() {
  if (process.argv[2]) return process.argv[2];
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  // Hide typed characters.
  rl._writeToOutput = (s) => {
    if (s.includes("Admin password")) process.stdout.write(s);
  };
  return new Promise((resolve) =>
    rl.question("Admin password: ", (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    }),
  );
}

const password = await ask();
if (!password || password.length < 12) {
  console.error("Please use a password of at least 12 characters.");
  process.exit(1);
}
const salt = randomBytes(16);
scrypt(password, salt, 64, { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, hash) => {
  if (err) throw err;
  console.log("\nSet this environment variable (e.g. Vercel → Settings → Environment Variables):\n");
  console.log(`ADMIN_PASSWORD_HASH=scrypt$${N}$${salt.toString("base64")}$${hash.toString("base64")}`);
  console.log("\nAlso set SESSION_SECRET to a random value of 32+ characters, for example:");
  console.log(`SESSION_SECRET=${randomBytes(32).toString("hex")}\n`);
});
