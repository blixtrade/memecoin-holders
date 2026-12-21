import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
const cleanEnv = { ...process.env };
delete cleanEnv.MEMECOINAPI_KEY;

test('cli --demo works offline without MEMECOINAPI_KEY', () => {
  const out = execFileSync(process.execPath, [cli, '--demo'], { env: cleanEnv, encoding: 'utf8' });
  assert.ok(out.trim().length > 10, 'expected non-empty demo output');
  assert.doesNotMatch(out, /\x1b\[/, 'non-TTY output should not contain ANSI escapes');
});

test('cli --demo --json emits valid JSON without MEMECOINAPI_KEY', () => {
  const out = execFileSync(process.execPath, [cli, '--demo', '--json'], { env: cleanEnv, encoding: 'utf8' });
  const parsed = JSON.parse(out);
  assert.ok(parsed && typeof parsed === 'object');
});

test('cli --demo --csv emits header and one row per holder', () => {
  const out = execFileSync(process.execPath, [cli, '--demo', '--csv'], { env: cleanEnv, encoding: 'utf8' });
  const lines = out.trim().split('\r\n');
  assert.equal(lines[0], 'rank,wallet,pct,tag');
  assert.ok(lines.length > 1);
  assert.ok(lines.slice(1).every((l) => l.split(',').length >= 4));
});

test('toCsv quotes commas, quotes and newlines (RFC 4180)', async () => {
  const { toCsv } = await import('../index.js');
  const csv = toCsv({ holders: [{ rank: 1, wallet: 'W1', pct: 5.5, label: 'a,b' }, { rank: 2, wallet: 'W2', pct: 1, label: 'say "hi"\nnow' }, { rank: 3, wallet: 'W3', pct: 1, is_dev: true }] });
  assert.equal(csv, 'rank,wallet,pct,tag\r\n1,W1,5.5,"a,b"\r\n2,W2,1,"say ""hi""\nnow"\r\n3,W3,1,DEV');
});
