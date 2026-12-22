// Entry program for the make.fun bounty boost-x-daily-20261221-2000.
// Node 22, standard library only, no network. It validates POSTS.json
// (1-4 distinct X status addresses from one account) and writes a copy
// plus a deterministic receipt.txt to the output directory.
// The entry itself is the quote posts named in POSTS.json; nothing this
// program writes is scored.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts)) {
  throw new Error('POSTS.json must hold {"posts": [...]}');
}
const addresses = parsed.posts.map((item) => {
  if (typeof item !== 'string') throw new Error('every post must be a string address');
  return item.trim();
});
if (addresses.length < 1 || addresses.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, found ${addresses.length}`);
}
const pattern = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)(?:[?#].*)?$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const address of addresses) {
  const match = pattern.exec(address);
  if (!match) throw new Error(`not an X status address: ${address}`);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) throw new Error(`duplicate post id: ${match[2]}`);
  ids.add(match[2]);
}
if (handles.size !== 1) {
  throw new Error('all quote posts must come from one account');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, 'POSTS.json'),
  JSON.stringify({ posts: addresses }, null, 2) + '\n',
);

const lines = [
  'boost-x-daily-20261221-2000',
  `account @${[...handles][0]}`,
  `validated ${addresses.length} distinct quote posts`,
  ...addresses.map((address, index) => `${index + 1}. ${address}`),
  '',
];
const receipt = lines.join('\n');
writeFileSync(join(outputDir, 'receipt.txt'), receipt);
console.log(receipt);
