// Address of one card: ?set=TRK&card=uss-enterprise-a-free-spirit (English name, so it stays the same in both languages).
export const cardSlug = name => String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/['’.,!?"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
/** The card a slug points to, or undefined. */
export const findCard = (cards, slug) => slug ? cards.find(c => cardSlug(c.name) === slug) : undefined;
/** `search` (location.search) with the set and card replaced; card null removes it. Other parameters (lang, preview) stay. */
export function withCard(search, set, name) {
  const p = new URLSearchParams(search);
  if (set) p.set('set', set);
  if (name) p.set('card', cardSlug(name)); else p.delete('card');
  const s = p.toString();
  return s ? '?' + s : '';
}
