// Okunan notlar tarayıcıda (localStorage) tutulur; sunucuya bir şey gönderilmez.
const KEY = 'nots:okundu';

export function okunanlar(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function okunduYap(id: string, done: boolean) {
  const set = okunanlar();
  if (done) set.add(id);
  else set.delete(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {}
}
