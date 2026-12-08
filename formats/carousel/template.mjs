// HTML for one carousel slide, built from the brand kit. 1080x1350 (Instagram 4:5).
// Slide types: cover, point, stat, list, quote, cta. Text auto-shrinks to fit its box.
import fs from 'node:fs';
import path from 'node:path';

export const SLIDE_W = 1080, SLIDE_H = 1350;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

// Custom background colour(s) asked for one piece: "bg": "#112233", optional "bg2" for a top-to-bottom blend.
// Returns the CSS background and whether it is dark (so text stays readable), or null when not set.
export function customBg(item) {
  if (!item.bg) return null;
  const cols = [item.bg, item.bg2].filter(Boolean);
  for (const x of cols) if (!/^#[0-9a-f]{6}$/i.test(x)) throw new Error(`Background colour must look like #1A2B3C, got "${x}"`);
  const lum = cols.map((x) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; });
  return { css: cols.length > 1 ? `linear-gradient(180deg,${cols[0]},${cols[1]})` : cols[0], dark: lum.reduce((a, v) => a + v, 0) / lum.length < 0.55 };
}

export function fontFace(kit, brand) {
  const f = brand.fonts || {};
  const out = [];
  for (const [key, fam] of [['heading', 'BrandHead'], ['body', 'BrandBody']]) {
    if (f[key] && f[key] !== 'TO_ADD') {
      const p = path.join(kit, 'fonts', f[key]);
      if (fs.existsSync(p)) out.push(`@font-face{font-family:${fam};src:url("data:font/ttf;base64,${fs.readFileSync(p).toString('base64')}");}`);
    }
  }
  return out.join('\n');
}

export function logoTag(kit, brand) {
  if (!brand.logo || brand.logo.includes('TO_ADD')) return '';
  const p = path.join(kit, brand.logo);
  if (!fs.existsSync(p)) return '';
  const ext = path.extname(p).slice(1).toLowerCase() === 'svg' ? 'svg+xml' : path.extname(p).slice(1).toLowerCase();
  return `<img class="logo" src="data:image/${ext};base64,${fs.readFileSync(p).toString('base64')}">`;
}

function body(s) {
  switch (s.type) {
    case 'cover':
      return `<div class="kicker">${esc(s.kicker)}</div><div class="fit cover-title">${esc(s.title)}</div><div class="bar"></div><div class="sub">${esc(s.sub)}</div>`;
    case 'point':
      return `${s.n != null ? `<div class="num">${esc(s.n)}</div>` : ''}<div class="fit title">${esc(s.title)}</div><div class="fit-body text">${esc(s.body)}</div>`;
    case 'stat':
      return `<div class="fit big">${esc(s.number)}</div><div class="fit title">${esc(s.label)}</div>${s.source ? `<div class="source">Source: ${esc(s.source)}</div>` : ''}`;
    case 'list':
      return `<div class="fit title">${esc(s.title)}</div><ul class="fit-body">${(s.items || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
    case 'quote':
      return `<div class="qmark">&ldquo;</div><div class="fit quote">${esc(s.text)}</div><div class="sub">${esc(s.by)}</div>`;
    case 'cta':
      return `<div class="fit cover-title">${esc(s.title)}</div><div class="bar"></div><div class="sub">${esc(s.sub)}</div>${s.action ? `<div class="action">${esc(s.action)}</div>` : ''}`;
    default:
      throw new Error(`Unknown slide type "${s.type}". Use cover, point, stat, list, quote or cta.`);
  }
}

export function slideHtml({ slide, index, count, brand, kit, handle, image }) {
  const c = brand.colors;
  const custom = customBg(slide);
  // "image_mode": "bg" (photo behind the text, dimmed) or "top" (photo on top, text below).
  const mode = image ? (slide.image_mode || 'bg') : null;
  if (mode && !['bg', 'top'].includes(mode)) throw new Error(`Unknown image_mode "${mode}". Use bg or top.`);
  const dim = Math.min(0.9, Math.max(0.2, Number(slide.dim ?? 0.65)));
  let dark = ['cover', 'stat', 'cta'].includes(slide.type) ? !slide.light : Boolean(slide.dark);
  if (custom) dark = custom.dark;
  if (mode === 'bg') dark = true;
  const bg = custom ? custom.css : (dark ? c.dark : c.light);
  const photo = !image ? '' : (mode === 'bg'
    ? `<div class="photo" style="background-image:url('${image}')"></div><div class="photo" style="background:rgba(6,12,20,${dim})"></div>`
    : `<div class="photo-top" style="background-image:url('${image}')"></div>`);
  const fg = dark ? (c.text_on_dark || '#FFFFFF') : c.dark;
  const last = index === count - 1;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontFace(kit, brand)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${SLIDE_W}px;height:${SLIDE_H}px;overflow:hidden}
body{background:${bg};color:${fg};font-family:BrandBody,BrandHead,"Helvetica Neue",Arial,"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif;position:relative}
.wrap{position:absolute;left:96px;right:96px;top:120px;bottom:190px;display:flex;flex-direction:column;justify-content:center;gap:36px}
.fit,.title,.cover-title,.big,.quote{font-family:BrandHead,"Helvetica Neue",Arial,"Noto Sans Devanagari","Nirmala UI",sans-serif;font-weight:800;line-height:1.08}
.kicker{font-size:34px;letter-spacing:4px;text-transform:uppercase;color:${c.primary};font-weight:700}
.cover-title{font-size:104px;max-height:620px;overflow:hidden}
.title{font-size:68px;max-height:360px;overflow:hidden}
.big{font-size:230px;color:${c.primary};max-height:300px;overflow:hidden;line-height:1}
.bar{width:140px;height:12px;background:${c.primary};border-radius:6px}
.sub{font-size:42px;line-height:1.3;opacity:.85}
.num{width:120px;height:120px;border-radius:60px;background:${c.primary};color:#fff;font-size:64px;font-weight:800;display:flex;align-items:center;justify-content:center}
.text,ul{font-size:46px;line-height:1.4;max-height:520px;overflow:hidden}
ul{list-style:none;display:flex;flex-direction:column;gap:26px}
li{padding-left:64px;position:relative}
li:before{content:"";position:absolute;left:0;top:.35em;width:34px;height:34px;border-radius:17px;background:${c.primary}}
.source{font-size:30px;opacity:.7;margin-top:8px}
.qmark{font-size:220px;line-height:.6;color:${c.primary};font-weight:800;height:110px}
.quote{font-size:72px;max-height:640px;overflow:hidden}
.action{align-self:flex-start;background:${c.primary};color:#fff;font-size:44px;font-weight:800;padding:26px 48px;border-radius:60px}
.foot{position:absolute;left:96px;right:96px;bottom:70px;height:80px;display:flex;align-items:center;justify-content:space-between;font-size:30px;opacity:.9}
.brand{display:flex;align-items:center;gap:20px;font-weight:700}
.logo{height:72px;width:auto}
.pager{display:flex;align-items:center;gap:18px}
.photo{position:absolute;inset:0;background-size:cover;background-position:center}
.photo-top{position:absolute;left:0;right:0;top:0;height:600px;background-size:cover;background-position:center}
body.top .wrap{top:650px;bottom:170px;justify-content:flex-start;gap:24px;overflow:hidden}
body.onphoto .kicker{color:#fff}
.arrow{width:64px;height:64px;border-radius:32px;background:${c.primary};color:#fff;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800}
</style></head><body class="${mode === 'top' ? 'top' : mode === 'bg' ? 'onphoto' : ''}">
${photo}
<div class="wrap">${body(slide)}</div>
<div class="foot"><div class="brand">${logoTag(kit, brand)}<span>${esc(handle || brand.name)}</span></div>
<div class="pager"><span>${index + 1}/${count}</span>${last ? '' : '<span class="arrow">&rsaquo;</span>'}</div></div>
<script>
// Shrink any box whose text overflows, 2px at a time, so long Hindi or English lines still fit.
for (const el of document.querySelectorAll('.fit,.fit-body')) {
  const cs = getComputedStyle(el);
  const maxH = parseFloat(cs.maxHeight) || 99999;
  el.style.maxHeight = 'none'; el.style.overflow = 'visible';
  let size = parseFloat(cs.fontSize);
  while ((el.offsetHeight > maxH || el.scrollWidth > el.clientWidth + 4) && size > 24) { size -= 2; el.style.fontSize = size + 'px'; }
}
// Photo on top leaves less room: shrink everything together until the whole block fits.
const wrap = document.querySelector('body.top .wrap');
if (wrap) {
  const parts = wrap.querySelectorAll('*');
  for (let round = 0; round < 30 && wrap.scrollHeight > wrap.clientHeight + 2; round++) {
    const sizes = [...parts].map((el) => parseFloat(getComputedStyle(el).fontSize));
    parts.forEach((el, i) => { el.style.fontSize = Math.max(20, sizes[i] * 0.95) + 'px'; });
  }
}
</script></body></html>`;
}
