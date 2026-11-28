import { useEffect } from 'react';

import { mBrand, useTheme } from '@/brand';
import { useCommand } from '@/react';

/**
 * Fabric paints the workspace on a canvas, so it can't read CSS variables; this pushes the active
 * theme's colours into it.
 */
export function CanvasThemeSync(): null {
  const { resolvedTheme } = useTheme();
  const { execute } = useCommand('viewport.setChrome');

  useEffect(() => {
    const colours = mBrand.themes[resolvedTheme];
    void execute({ workspace: colours.workspace, selection: colours.selection });
  }, [resolvedTheme, execute]);

  return null;
}
