// 어색한 줄바꿈 줄이기
// - 중국어: 글자 사이 아무 데서나 줄이 바뀌지 않도록(word-break: keep-all) 하고,
//   브라우저 단어 분석(Intl.Segmenter)으로 찾은 단어 경계에만 <wbr> 을 넣어 단어 단위로 줄을 바꿈.
//   마지막 4글자 정도는 경계를 넣지 않아 마지막 줄에 한두 글자만 남지 않게 함.
// - 한국어: 이미 띄어쓰기 단위로 줄을 바꾸므로, 마지막 단어가 짧으면 앞 단어와 묶음.
const BLOCKS = 'main h1, main h2, main h3, main p, main li, main dt, main dd, main .biz-item__summary, main .biz-item__title, main .group-caption > span:last-child';
const PUNCT = /^[\s.,。，、．:：;；!?！？()（）「」『』"'’”·]+$/;

function skip(n: Node) {
  const p = n.parentElement;
  return !p || !!p.closest('[aria-hidden="true"], [data-words], script, style, .nobr');
}

function lastTextNode(el: Node): Text | null {
  for (let n = el.lastChild; n; n = n.previousSibling) {
    if (n.nodeType === 3 && n.textContent && n.textContent.trim()) return skip(n) ? null : (n as Text);
    if (n.nodeType === 1) {
      const t = lastTextNode(n);
      if (t) return t;
      if ((n.textContent ?? '').trim()) return null;
    }
  }
  return null;
}

// 한국어: 짧은 마지막 단어를 앞 단어와 묶음
function glueKo(el: HTMLElement) {
  const node = lastTextNode(el);
  if (!node) return;
  const s = node.textContent ?? '';
  const trimmed = s.replace(/\s+$/, '');
  const sp = trimmed.lastIndexOf(' ');
  if (sp <= 0) return;
  if (trimmed.slice(sp + 1).replace(/[.,!?]/g, '').length > 4) return;
  const cut = trimmed.lastIndexOf(' ', sp - 1) + 1;
  if (cut <= 0) return;
  const span = document.createElement('span');
  span.className = 'nobr';
  span.textContent = s.slice(cut);
  node.textContent = s.slice(0, cut);
  node.after(span);
}

// 중국어: 단어 경계에 <wbr>, 문단 끝 약 4글자는 경계 없이
function segmentZh(node: Text, seg: Intl.Segmenter, isLast: boolean) {
  const s = node.textContent ?? '';
  if (!/[一-鿿]/.test(s)) return;
  const parts = Array.from(seg.segment(s), (x) => x.segment);
  // 끝에서부터 4글자(문장부호 제외)를 채우는 조각들은 붙여 둠
  let keepFrom = parts.length;
  if (isLast) {
    let count = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      if (!PUNCT.test(parts[i])) count += parts[i].length;
      keepFrom = i;
      if (count >= 4) break;
    }
  }
  // 가운뎃점으로 묶인 덩어리(총代理·经销 등, 단어 결합 문자 포함) 안에서는 줄을 바꾸지 않음
  const glued = new Set<number>();
  for (const m of s.matchAll(/\S*\u2060\S*/g)) for (let k = m.index! + 1; k < m.index! + m[0].length; k++) glued.add(k);
  const frag = document.createDocumentFragment();
  let pos = 0;
  parts.forEach((part, i) => {
    frag.append(part);
    pos += part.length;
    if (glued.has(pos)) return;
    const next = parts[i + 1];
    if (!next || i + 1 >= keepFrom) return;
    // 문장부호 앞에는 경계를 넣지 않음(줄 첫머리에 부호가 오지 않게)
    // 가운뎃점 묶음(단어 결합 문자 \u2060) 앞뒤에도 넣지 않음
    if (PUNCT.test(next) || /\s$/.test(part) || /\u2060$/.test(part) || /^\u2060/.test(next)) return;
    frag.append(document.createElement('wbr'));
  });
  node.replaceWith(frag);
}

// 가운뎃점(·)으로 이어진 짧은 낱말(총판·대리점, 韩国·香港)이 점 뒤에서 갈라지지 않게 단어 결합 문자를 넣음
function joinDots() {
  const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n.textContent ?? '';
    // 짧은 낱말 묶음(8글자 이하)만 묶음. '총판·대리·TP·홍보·환자유치까지'처럼 긴 나열은 점 뒤에서 줄을 바꿀 수 있게 둠
    if (t.includes('·') && !skip(n)) n.textContent = t.replace(/\S+/g, (w) => (w.includes('·') && w.length <= 8 ? w.replace(/(\S)·(?=\S)/g, '$1\u2060·\u2060') : w));
  }
}

export function fixWidows() {
  const zh = document.documentElement.lang.startsWith('zh');
  joinDots();
  const blocks = Array.from(document.querySelectorAll<HTMLElement>(BLOCKS)).filter(
    (el) => !Array.from(el.children).some((c) => ['DIV', 'P', 'UL', 'OL', 'LI', 'H2', 'H3', 'ARTICLE'].includes(c.tagName)),
  );
  if (!zh) { blocks.forEach(glueKo); return; }
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return;
  document.documentElement.classList.add('zh-words');
  const seg = new Intl.Segmenter('zh', { granularity: 'word' });
  const lasts = new Set(blocks.map((b) => lastTextNode(b)).filter(Boolean));
  const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) if (!skip(n) && (n.textContent ?? '').trim()) nodes.push(n as Text);
  nodes.forEach((t) => segmentZh(t, seg, lasts.has(t)));
}
