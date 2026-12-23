/**
 * Copies every collection to server/backups/<date-time>/ as JSON files.
 *   npm run backup -w server
 *
 * Free Atlas databases have no automatic backups, so run this regularly (e.g. weekly) and
 * keep a copy somewhere safe and private (an external drive or a private cloud folder).
 * The files contain personal data and password hashes: never share them or put them on GitHub.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Prisma } from '@prisma/client';
import { db } from '../src/db.js';

const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const dir = join(import.meta.dirname, '..', 'backups', stamp);
await mkdir(dir, { recursive: true });

let total = 0;
for (const model of Prisma.dmmf.datamodel.models) {
  const key = model.name[0]!.toLowerCase() + model.name.slice(1);
  const delegate = (db as unknown as Record<string, { findMany: () => Promise<unknown[]> }>)[key];
  if (!delegate) continue;
  const rows = await delegate.findMany();
  await writeFile(join(dir, `${model.dbName ?? model.name}.json`), JSON.stringify(rows, null, 2));
  total += rows.length;
  console.log(`  ${(model.dbName ?? model.name).padEnd(28)} ${rows.length}`);
}
console.log(`\nBacked up ${total} records to ${dir}`);
await db.$disconnect();
