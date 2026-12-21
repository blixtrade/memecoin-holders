// Zero-key public fallback using Solana JSON-RPC (getTokenSupply + getTokenLargestAccounts).
import { addr } from './client.js';

async function rpc(method, params, { rpcUrl, timeoutMs }) {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Solana RPC HTTP ${res.status}`);
  const json = await res.json();
  if (json.error) throw new Error(json.error.message || 'Solana RPC error');
  return json.result;
}

/** Fetch live top-20 holders from public Solana RPC without an API key. */
export async function freeTopHolders(mint, { rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com', timeoutMs = 15000 } = {}) {
  addr(mint, 'mint');
  const [supplyRes, largestRes] = await Promise.all([
    rpc('getTokenSupply', [mint], { rpcUrl, timeoutMs }),
    rpc('getTokenLargestAccounts', [mint], { rpcUrl, timeoutMs }),
  ]);
  const total = Number(supplyRes?.value?.uiAmount || 0);
  const accounts = (largestRes?.value || []).slice(0, 20);
  const holders = accounts.map((a, i) => {
    const amt = Number(a.uiAmount || 0);
    return { rank: i + 1, wallet: a.address, amount: amt, pct: total > 0 ? Number(((amt / total) * 100).toFixed(2)) : 0 };
  });
  const top10 = Number(holders.slice(0, 10).reduce((s, h) => s + h.pct, 0).toFixed(2));
  const top20 = Number(holders.reduce((s, h) => s + h.pct, 0).toFixed(2));
  return { mint, holders_total: holders.length, top10_pct: top10, top20_pct: top20, dev_pct: 0, holders, source: 'solana-rpc' };
}
