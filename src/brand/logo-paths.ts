import type { LogoColors } from '@/brand/brand.schema';

/**
 * Logo geometry for the Kanvaskit mark, wordmark and combined logo.
 * Shapes are stored as data and rendered to standalone SVG by renderLogoSvg.
 * Generated from the logo source artwork; the element order is the paint order.
 */

export type LogoRole = 'ink' | 'accent' | 'dot';
export type LogoShape =
  | {
      kind: 'rect';
      role: LogoRole;
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
    }
  | { kind: 'polygon'; role: LogoRole; points: string; roundJoin?: number } // roundJoin = stroke width for rounded corners
  | { kind: 'circle'; role: LogoRole; cx: number; cy: number; r: number }
  | { kind: 'path'; role: LogoRole; d: string };
export type LogoVariant = 'icon' | 'logo' | 'wordmark';

export const mIconViewBox = '0 0 280 250';
export const mLogoViewBox = '0 0 1260 250';
export const mWordmarkViewBox = '336 23 917 163';

const mWordmarkBasePath =
  'M404.2 183 365 130.8V183H336V23H365V125L403.9 76.1H437.4L395.3 127L439.6 183ZM492.6 185.2Q478 185.2 466.2 177.9Q454.5 170.6 447.9 158Q441.2 145.4 441.2 129.7Q441.2 113.7 447.9 101.1Q454.5 88.5 466.2 81.2Q478 73.9 492.6 73.9Q504.1 73.9 513.1 78.5Q519.1 81.6 523.5 86.3V76.1H552.3V183H523.5V172.6Q519.1 177.2 513.1 180.3Q504.1 185.2 492.6 185.2ZM497.9 158.4Q510 158.4 517.6 150.4Q525.1 142.3 525.1 129.4Q525.1 121 521.7 114.5Q518.2 108 512.1 104.3Q506.1 100.7 497.9 100.7Q489.9 100.7 483.8 104.3Q477.7 108 474.3 114.5Q470.9 121 470.9 129.4Q470.9 138.1 474.3 144.6Q477.7 151.1 483.8 154.8Q489.9 158.4 497.9 158.4ZM644.9 183V121.7Q644.9 112.2 638.9 106.2Q633 100.2 623.5 100.2Q617.3 100.2 612.4 102.9Q607.5 105.5 604.8 110.4Q602 115.3 602 121.7V183H573V76.1H602V86.1Q606 82.1 611.3 79.2Q620.8 73.9 633 73.9Q644.7 73.9 654 79.8Q663.3 85.6 668.6 95Q673.9 104.4 673.9 115.3V183ZM727.1 183 680 76.1H711.9L738 143.8L764.1 76.1H794.8L747.9 183ZM847.8 185.2Q833.2 185.2 821.5 177.9Q809.8 170.6 803.1 158Q796.5 145.4 796.5 129.7Q796.5 113.7 803.1 101.1Q809.8 88.5 821.5 81.2Q833.2 73.9 847.8 73.9Q859.3 73.9 868.4 78.5Q874.4 81.6 878.8 86.3V76.1H907.6V183H878.8V172.6Q874.4 177.2 868.4 180.3Q859.3 185.2 847.8 185.2ZM853.1 158.4Q865.3 158.4 872.8 150.4Q880.4 142.3 880.4 129.4Q880.4 121 876.9 114.5Q873.5 108 867.4 104.3Q861.3 100.7 853.1 100.7Q845.2 100.7 839.1 104.3Q833 108 829.6 114.5Q826.1 121 826.1 129.4Q826.1 138.1 829.6 144.6Q833 151.1 839.1 154.8Q845.2 158.4 853.1 158.4ZM965 185.4Q955.9 185.4 947.2 183Q938.4 180.6 931.1 176.3Q923.8 171.9 918.5 165.7L935.8 148.3Q941.3 154.5 948.6 157.6Q955.9 160.6 964.8 160.6Q971.9 160.6 975.5 158.7Q979.2 156.7 979.2 152.7Q979.2 148.3 975.3 145.8Q971.4 143.4 965.2 141.7Q959 140.1 952.3 138Q945.5 135.9 939.3 132.4Q933.1 129 929.3 122.9Q925.4 116.8 925.4 107.1Q925.4 96.9 930.4 89.4Q935.3 81.9 944.6 77.7Q953.9 73.5 966.6 73.5Q979.8 73.5 990.6 78.1Q1001.3 82.8 1008.4 92L990.9 109.5Q986 103.6 979.9 100.9Q973.9 98.2 966.8 98.2Q960.4 98.2 956.9 100.2Q953.5 102.2 953.5 105.8Q953.5 109.7 957.4 112Q961.2 114.2 967.4 115.8Q973.6 117.5 980.4 119.6Q987.1 121.7 993.2 125.5Q999.3 129.2 1003.2 135.4Q1007.1 141.6 1007.1 151.4Q1007.1 167.1 995.8 176.3Q984.5 185.4 965 185.4Z';

const mWordmarkAccentPath =
  'M1089.7 183 1050.5 130.8V183H1021.5V23H1050.5V125L1089.5 76.1H1122.9L1080.8 127L1125.1 183ZM1133.4 183V76.1H1162.6V183ZM1148 58.9Q1140.9 58.9 1136.3 54.1Q1131.6 49.3 1131.6 42.3Q1131.6 35.4 1136.3 30.5Q1140.9 25.7 1148 25.7Q1155.3 25.7 1159.8 30.5Q1164.4 35.4 1164.4 42.3Q1164.4 49.3 1159.8 54.1Q1155.3 58.9 1148 58.9ZM1199 183V101.6H1174V76.1H1199V31.6H1228V76.1H1253V101.6H1228V183Z';

export const mIconShapes: readonly LogoShape[] = [
  { kind: 'rect', role: 'ink', x: 8, y: 8, width: 228, height: 18 },
  { kind: 'rect', role: 'ink', x: 8, y: 8, width: 18, height: 215 },
  { kind: 'polygon', role: 'ink', points: '228,8 246,8 246,157 228,149' },
  { kind: 'polygon', role: 'ink', points: '8,205 180,205 185,223 8,223' },
  { kind: 'rect', role: 'accent', x: 0, y: 0, width: 36, height: 36, rx: 7 },
  { kind: 'rect', role: 'accent', x: 218, y: 0, width: 36, height: 36, rx: 7 },
  { kind: 'rect', role: 'accent', x: 0, y: 196, width: 36, height: 36, rx: 7 },
  { kind: 'circle', role: 'dot', cx: 171, cy: 81, r: 33.5 },
  { kind: 'polygon', role: 'accent', points: '106,97 46,186 166,186', roundJoin: 10 },
  { kind: 'polygon', role: 'ink', points: '182,150 272,192 236,205 217,243', roundJoin: 9 },
];

export const mWordmarkShapes: readonly LogoShape[] = [
  { kind: 'path', role: 'ink', d: mWordmarkBasePath },
  { kind: 'path', role: 'accent', d: mWordmarkAccentPath },
];

const mLogoShapes: readonly LogoShape[] = [...mIconShapes, ...mWordmarkShapes];

export function getLogoShapes(variant: LogoVariant): readonly LogoShape[] {
  switch (variant) {
    case 'icon':
      return mIconShapes;
    case 'wordmark':
      return mWordmarkShapes;
    case 'logo':
      return mLogoShapes;
  }
}

export function getLogoViewBox(variant: LogoVariant): string {
  switch (variant) {
    case 'icon':
      return mIconViewBox;
    case 'logo':
      return mLogoViewBox;
    case 'wordmark':
      return mWordmarkViewBox;
  }
}

export function renderLogoSvg(
  variant: LogoVariant,
  colors: LogoColors | 'css-vars',
  options?: { title?: string; style?: string },
): string {
  const title = escapeXml(options?.title ?? 'Kanvaskit');
  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${getLogoViewBox(variant)}" role="img" aria-label="${title}">`,
  ];
  if (options?.style) {
    lines.push(`<style>${options.style}</style>`);
  }
  lines.push(`<title>${title}</title>`);
  for (const shape of getLogoShapes(variant)) {
    lines.push(renderShape(shape, colors));
  }
  lines.push('</svg>');
  return `${lines.join('\n')}\n`;
}

function colorFor(role: LogoRole, colors: LogoColors | 'css-vars'): string {
  return colors === 'css-vars' ? `var(--brand-${role})` : colors[role];
}

function renderShape(shape: LogoShape, colors: LogoColors | 'css-vars'): string {
  const fill = colorFor(shape.role, colors);
  switch (shape.kind) {
    case 'rect': {
      const rx = shape.rx === undefined ? '' : ` rx="${String(shape.rx)}"`;
      return `<rect x="${String(shape.x)}" y="${String(shape.y)}" width="${String(shape.width)}" height="${String(shape.height)}"${rx} fill="${fill}"/>`;
    }
    case 'circle':
      return `<circle cx="${String(shape.cx)}" cy="${String(shape.cy)}" r="${String(shape.r)}" fill="${fill}"/>`;
    case 'path':
      return `<path fill="${fill}" d="${shape.d}"/>`;
    case 'polygon': {
      const join =
        shape.roundJoin === undefined
          ? ''
          : ` stroke="${fill}" stroke-width="${String(shape.roundJoin)}" stroke-linejoin="round"`;
      return `<polygon points="${shape.points}" fill="${fill}"${join}/>`;
    }
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
