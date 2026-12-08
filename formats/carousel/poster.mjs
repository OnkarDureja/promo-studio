// HTML for ONE single image: Instagram post, story, poster, LinkedIn image or thumbnail, built from the brand kit.
// Types: headline, stat, quote, announce, thumb. Sizes: square, portrait, story, thumbnail, linkedin.
// Text auto-shrinks to fit. In any title, *word* is shown in the brand color. Optional photo: "image" (+ "image_side").
import fs from 'node:fs';
import path from 'node:path';
import { esc, fontFace, logoTag, customBg } from './template.mjs';

export const SIZES = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920], thumbnail: [1280, 720], linkedin: [1200, 627] };
export const TYPES = ['headline', 'stat', 'quote', 'announce', 'thumb'];

const hl = (s = '') => esc(s).replace(/\*(.+?)\*/g, '<span class="hl">$1</span>');

export function imageData(dir, rel) {
  if (!rel) return null;
  const p = path.resolve(dir, rel);
  if (!fs.existsSync(p)) throw new Error(`Image not found: ${p}`);
  const ext = path.extname(p).slice(1).toLowerCase().replace('jpg', 'jpeg');
  return `data:image/${ext};base64,${fs.readFileSync(p).toString('base64')}`;
}

export function postHtml({ post, size, brand, kit, handle, image }) {
  const [W, H] = SIZES[size];
  const c = brand.colors;
  const k = Math.min(W, H) / 1080;
  const px = (n) => `${Math.round(n * k)}px`;
  const story = size === 'story';
  const isThumb = post.type === 'thumb';
  const custom = customBg(post);
  const dark = image ? true : custom ? custom.dark : (post.light ? false : (post.dark ?? ['stat', 'thumb', 'headline', 'announce'].includes(post.type)));
  const bg = custom ? custom.css : (dark ? c.dark : c.light);
  const fg = dark ? (c.text_on_dark || '#FFFFFF') : c.dark;
  const side = post.image_side || (isThumb ? 'right' : 'bg');
  const footer = post.footer ?? !isThumb;

  let inner = '';
  switch (post.type) {
    case 'headline':
      inner = `${post.kicker ? `<div class="kicker">${esc(post.kicker)}</div>` : ''}<div class="fit title" style="font-size:${px(112)};max-height:${Math.round(H * 0.42)}px">${hl(post.title)}</div><div class="bar"></div>${post.sub ? `<div class="sub">${esc(post.sub)}</div>` : ''}${post.action ? `<div class="action">${esc(post.action)}</div>` : ''}`;
      break;
    case 'stat':
      inner = `<div class="fit big" style="font-size:${px(250)};max-height:${Math.round(H * 0.26)}px">${esc(post.number)}</div><div class="fit title" style="font-size:${px(70)};max-height:${Math.round(H * 0.28)}px">${hl(post.label)}</div>${post.source ? `<div class="source">Source: ${esc(post.source)}</div>` : ''}`;
      break;
    case 'quote':
      inner = `<div class="qmark">&ldquo;</div><div class="fit title" style="font-size:${px(78)};max-height:${Math.round(H * 0.46)}px">${hl(post.text)}</div><div class="sub">${esc(post.by)}</div>`;
      break;
    case 'announce':
      inner = `${post.kicker ? `<div class="kicker">${esc(post.kicker)}</div>` : ''}<div class="fit title" style="font-size:${px(100)};max-height:${Math.round(H * 0.3)}px">${hl(post.title)}</div><div class="lines">${(post.lines || []).map((l) => `<div class="line">${esc(l)}</div>`).join('')}</div>${post.action ? `<div class="action">${esc(post.action)}</div>` : ''}`;
      break;
    case 'thumb':
      inner = `${post.tag ? `<div class="tag">${esc(post.tag)}</div>` : ''}<div class="fit thumb" style="font-size:150px;max-height:${Math.round(H * 0.7)}px">${hl(post.title)}</div>`;
      break;
    default:
      throw new Error(`Unknown type "${post.type}". Use ${TYPES.join(', ')}.`);
  }

  // Safe zones: story keeps clear of the Instagram top and bottom bars; others keep room for the footer.
  const padX = isThumb ? 64 : Math.round(86 * k);
  const top = story ? 250 : (isThumb ? 56 : Math.round(110 * k));
  const bottom = story ? 340 : (isThumb ? 56 : Math.round(footer ? 200 * k : 110 * k));
  const textW = isThumb && image && side === 'right' ? '56%' : '100%';

  const photo = !image ? '' : (side === 'right'
    ? `<div class="photo-r" style="background-image:url('${image}')"></div><div class="photo-fade"></div>`
    : `<div class="photo-bg" style="background-image:url('${image}')"></div><div class="photo-dim"></div>`);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontFace(kit, brand)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${bg};color:${fg};font-family:BrandBody,BrandHead,"Helvetica Neue",Arial,"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif;position:relative}
.fit,.title,.big,.thumb{font-family:BrandHead,"Helvetica Neue",Arial,"Noto Sans Devanagari","Nirmala UI",sans-serif;font-weight:800;line-height:1.08}
.thumb{font-weight:900;line-height:1.02;text-transform:uppercase}
.hl{color:${c.primary}}
.photo-bg{position:absolute;inset:0;background-size:cover;background-position:center}
.photo-dim{position:absolute;inset:0;background:linear-gradient(rgba(6,12,20,.55),rgba(6,12,20,.82))}
.photo-r{position:absolute;right:0;top:0;bottom:0;width:48%;background-size:cover;background-position:top center}
.photo-fade{position:absolute;right:0;top:0;bottom:0;width:48%;background:linear-gradient(to right,${custom ? (post.bg2 || post.bg) : bg} 0%,rgba(0,0,0,0) 45%)}
.wrap{position:absolute;left:${padX}px;right:${padX}px;top:${top}px;bottom:${bottom}px;display:flex;flex-direction:column;justify-content:center;gap:${px(34)};width:${textW};max-width:calc(100% - ${padX * 2}px)}
.kicker{font-size:${px(34)};letter-spacing:4px;text-transform:uppercase;color:${c.primary};font-weight:700}
.tag{align-self:flex-start;background:${c.primary};color:#fff;font-size:34px;font-weight:800;padding:10px 26px;border-radius:40px;letter-spacing:2px;text-transform:uppercase}
.big{color:${c.primary};line-height:1}
.bar{width:${px(140)};height:${px(12)};background:${c.primary};border-radius:6px}
.sub{font-size:${px(44)};line-height:1.3;opacity:.88}
.source{font-size:${px(30)};opacity:.7}
.qmark{font-size:${px(220)};line-height:.6;color:${c.primary};font-weight:800;height:${px(110)}}
.lines{display:flex;flex-direction:column;gap:${px(20)}}
.line{font-size:${px(50)};line-height:1.25;padding-left:${px(34)};border-left:${px(10)} solid ${c.primary}}
.action{align-self:flex-start;background:${c.primary};color:#fff;font-size:${px(44)};font-weight:800;padding:${px(26)} ${px(48)};border-radius:60px}
.foot{position:absolute;left:${padX}px;right:${padX}px;bottom:${story ? 250 : Math.round(70 * k)}px;height:${px(80)};display:${footer ? 'flex' : 'none'};align-items:center;font-size:${px(30)};opacity:.9}
.brand{display:flex;align-items:center;gap:20px;font-weight:700}
.logo{height:${px(72)};width:auto}
</style></head><body>
${photo}
<div class="wrap">${inner}</div>
<div class="foot"><div class="brand">${logoTag(kit, brand)}<span>${esc(handle || brand.name)}</span></div></div>
<script>
// Shrink any box whose text overflows, 2px at a time, so long Hindi or English lines still fit.
for (const el of document.querySelectorAll('.fit')) {
  const cs = getComputedStyle(el);
  const maxH = parseFloat(cs.maxHeight) || 99999;
  el.style.maxHeight = 'none'; el.style.overflow = 'visible';
  let size = parseFloat(cs.fontSize);
  while ((el.offsetHeight > maxH || el.scrollWidth > el.clientWidth + 4) && size > 24) { size -= 2; el.style.fontSize = size + 'px'; }
}
</script></body></html>`;
}
