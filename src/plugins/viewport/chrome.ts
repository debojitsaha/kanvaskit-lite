import { FabricObject, type Canvas } from 'fabric';

export interface ViewportChrome {
  workspace: string;
  selection: string;
}

const mHexColorPattern = /^#[0-9a-fA-F]{6}$/;

/** Applies workspace background and selection colours; existing objects are updated too. */
export function applyChrome(canvas: Canvas, chrome: ViewportChrome): void {
  const { workspace, selection } = chrome;
  canvas.backgroundColor = workspace;
  canvas.selectionBorderColor = selection;
  canvas.selectionColor = mHexColorPattern.test(selection) ? `${selection}1A` : selection;

  FabricObject.ownDefaults.borderColor = selection;
  FabricObject.ownDefaults.cornerColor = selection;
  FabricObject.ownDefaults.cornerStrokeColor = selection;

  for (const obj of canvas.getObjects()) {
    obj.set({ borderColor: selection, cornerColor: selection, cornerStrokeColor: selection });
  }
}
