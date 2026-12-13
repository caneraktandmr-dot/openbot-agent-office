// Jev hold and the one-line director summary. Pure, so the office can test them without messaging agents.

export const JEV_HOLD_AT = 0.45;

const TERMINAL_BAD = new Set(['failed', 'error', 'send_error', 'interrupted']);
const TERMINAL = new Set(['completed', ...TERMINAL_BAD]);

// A real Jev answer with no owner, owner "none", or low confidence must not send.
// A missing key, a failed call, or an abort stays on the keyword path and still sends.
export function jevVia(owner, confidence) {
  const score = Number(confidence);
  if (!owner || owner === 'none' || !Number.isFinite(score) || score < JEV_HOLD_AT) return 'unsure';
  return 'jev';
}

// Ignore a finished thread that was already on the agent before this swarm message.
export function statusIsForThisSend(status, sentAt) {
  let at = Number(status?.updatedAt || 0);
  const sent = Number(sentAt || 0);
  if (!at || !sent) return true;
  if (at < 1e12) at *= 1000;
  return at + 5000 >= sent;
}

export function resultSettled(row) {
  const status = String(row?.latest?.status || row?.status || '');
  if (TERMINAL.has(status)) return true;
  return String(row?.latest?.lastReply || '').trim().length > 40;
}

export function directorSentence(run) {
  const ok = [];
  const bad = [];
  for (const row of run?.results || []) {
    const status = String(row?.latest?.status || row?.status || '');
    const name = String(row?.agentName || row?.agentId || 'ajan');
    if (TERMINAL_BAD.has(status)) bad.push(name);
    else ok.push(name);
  }
  const bits = [];
  if (ok.length) bits.push(ok.slice(0, 4).join(', ') + (ok.length > 4 ? ' ve diğerleri' : '') + ' bitti');
  if (bad.length) bits.push(bad.slice(0, 3).join(', ') + ' takıldı');
  const clash = (run?.conflicts || []).map((item) => item?.path).filter(Boolean).slice(0, 2);
  if (clash.length) bits.push('Çakışma: ' + clash.join(', '));
  let line = (bits.join('. ') || 'Swarm bitti') + '.';
  if (line.length > 170) line = line.slice(0, 166).trimEnd() + '…';
  return line;
}
