export { freeTopHolders } from './lib/free.js';
import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
export const USAGE = 'Usage: memecoin-holders <mint> [--json]';

/** The 20 largest holders, with curve, pool and dev wallets flagged. */
export const topHolders = (mint, o = {}) => call('/v1/memecoin/token/' + addr(mint, 'mint') + '/holders/top', o);

const tag = (h) => h.is_curve ? 'curve' : h.is_pool ? 'pool' : h.is_dev ? 'DEV' : h.label || '';

export function view(d) {
  return [
    (d.symbol ? '$' + d.symbol + '  ' : '') + d.mint,
    'Holders: ' + num(d.holders_total, 0) + '   top 10: ' + num(d.top10_pct) + '%   top 20: ' + num(d.top20_pct) + '%   dev: ' + num(d.dev_pct) + '%',
    '',
    table(d.holders || [], [['#', (h) => h.rank], ['WALLET', (h) => h.wallet], ['SHARE', (h) => num(h.pct) + '%'], ['', tag]]),
  ].join('\n');
}

export async function run(args) {
  if (args.free) { if (!args._[0]) throw new Error(USAGE); const { freeTopHolders } = await import('./lib/free.js'); const data = await freeTopHolders(args._[0]); return { data, text: view(data) }; }
  if (!args._[0]) throw new Error(USAGE);
  const data = await topHolders(args._[0]);
  return { data, text: view(data) };
}
