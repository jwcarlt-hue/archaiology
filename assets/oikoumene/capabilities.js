// Boundary between this website and the hosted Oikoumene service, which is developed separately.
//
// The service is not live. While apiBase is empty this file makes no network requests and every feature
// is off. When a reviewed service exists, set apiBase to its address (planned: '/api/oikoumene/v0.1').
//
// These flags only decide what the page shows. The server must authorize every action itself.
// Put no keys, passwords or tokens in this file: everyone can read it.
export const config = Object.freeze({ apiBase: '' });

const FLAGS = ['registry_public', 'explorer_signup', 'explorer_stamps', 'creator_submissions', 'creator_attestation', 'roleplay', 'portal_transfer'];
const off = () => Object.fromEntries(FLAGS.map(f => [f, false]));

// Resolves to all flags. Anything other than an explicit `true` from the server counts as off.
export async function capabilities({ apiBase = config.apiBase, fetcher = fetch } = {}) {
  if (!apiBase) return off();
  try {
    const r = await fetcher(`${apiBase}/capabilities`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return off();
    const body = await r.json(), got = body?.features ?? {};
    return Object.fromEntries(FLAGS.map(f => [f, got[f] === true]));
  } catch { return off(); }
}

// Future hosted controls carry data-requires="flag_name" and stay hidden until that flag is on.
if (typeof document !== 'undefined') capabilities().then(c => document.querySelectorAll('[data-requires]').forEach(el => { el.hidden = !c[el.dataset.requires]; }));
