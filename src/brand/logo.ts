/**
 * The DAVENTRA mark, redrawn as vectors from the approved brand board:
 * a folded ribbon (the D), the decision chevron (the V) and the copper fold.
 */
export const MARK_VIEWBOX = { x: 30, y: 60, w: 858, h: 778 };

export const MARK = {
  ribbon: 'M30 60H540C740 60 888 200 888 385V438H710V385C710 285 615 207 500 207H115Z',
  chevron: 'M162 385H350L500 640L403 815Z',
  fold: 'M710 438H888L648 838H470Z',
  shade: 'M445 547L500 640L622 430Z',
};

export function markSvg(cls = '', title = ''): string {
  const { x, y, w, h } = MARK_VIEWBOX;
  return `<svg class="mark ${cls}" viewBox="${x} ${y} ${w} ${h}" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"'}>
    <defs><linearGradient id="shade" x1="1" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#F47B35" stop-opacity="0"/><stop offset="1" stop-color="#F47B35" stop-opacity=".45"/></linearGradient></defs>
    <path class="m-ink" d="${MARK.ribbon}"/>
    <path class="m-ink" d="${MARK.chevron}"/>
    <path d="${MARK.shade}" fill="url(#shade)"/>
    <path class="m-fold" d="${MARK.fold}"/>
  </svg>`;
}
