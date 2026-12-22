// The part of a card image that the PC tiles show. The tiles place the card at 130% of their width, 31% down
// (see tier-grid.tsx). A strip that starts at 0.31 * (1 - height) looks exactly the same at the same position.
const POSITION = 0.31, HEIGHT = 0.45;
export const STRIP = {position: POSITION, height: HEIGHT, top: POSITION * (1 - HEIGHT), width: 400, quality: 60};
/** /cards/trk/<id>.webp -> /cards/trk/thumb/<id>.webp */
export const thumbPath = path => path.replace(/\/([^/]+)$/, '/thumb/$1');
