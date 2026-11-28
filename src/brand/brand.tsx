import type { ComponentProps, ReactElement } from 'react';

import { mBrand } from '@/brand/brand.config';
import { getLogoShapes, getLogoViewBox, type LogoVariant } from '@/brand/logo-paths';

export interface BrandSvgProps extends Omit<ComponentProps<'svg'>, 'children' | 'viewBox'> {
  decorative?: boolean;
}

function LogoSvg({
  variant,
  decorative,
  ...props
}: BrandSvgProps & { variant: LogoVariant }): ReactElement {
  const a11y = decorative
    ? ({ 'aria-hidden': true, focusable: 'false' } as const)
    : ({ role: 'img', 'aria-label': mBrand.name } as const);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={getLogoViewBox(variant)}
      fill="none"
      {...a11y}
      {...props}
    >
      {decorative ? null : <title>{mBrand.name}</title>}
      {getLogoShapes(variant).map((shape, index) => {
        const colour = `var(--brand-${shape.role})`;
        switch (shape.kind) {
          case 'rect':
            return (
              <rect
                key={index}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                {...(shape.rx !== undefined ? { rx: shape.rx } : {})}
                fill={colour}
              />
            );
          case 'circle':
            return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill={colour} />;
          case 'path':
            return <path key={index} d={shape.d} fill={colour} />;
          case 'polygon':
            return (
              <polygon
                key={index}
                points={shape.points}
                fill={colour}
                {...(shape.roundJoin !== undefined
                  ? {
                      stroke: colour,
                      strokeWidth: shape.roundJoin,
                      strokeLinejoin: 'round' as const,
                    }
                  : {})}
              />
            );
        }
      })}
    </svg>
  );
}

export function BrandIcon(props: BrandSvgProps): ReactElement {
  return <LogoSvg variant="icon" {...props} />;
}

export function BrandLogo(props: BrandSvgProps): ReactElement {
  return <LogoSvg variant="logo" {...props} />;
}

export function BrandWordmark(props: BrandSvgProps): ReactElement {
  return <LogoSvg variant="wordmark" {...props} />;
}

export function BrandName(props: ComponentProps<'span'>): ReactElement {
  return <span {...props}>{mBrand.name}</span>;
}

/**
 * Compound brand component. All values come from src/brand/brand.config.ts; colours come from
 * CSS variables in src/brand/generated/tokens.css so they follow the active theme.
 */
export const Brand = {
  Icon: BrandIcon,
  Logo: BrandLogo,
  Wordmark: BrandWordmark,
  Name: BrandName,
} as const;
