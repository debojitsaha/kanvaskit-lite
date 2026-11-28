import { Ellipse, Rect } from 'fabric';

import { mDefaultEllipse, mDefaultRect } from '@/constants/objects';
import type { Editor } from '@/core';

import { placeOnArtboard } from '@/plugins/objects/place';

export function addRectObject(editor: Editor, fill: string): string {
  return placeOnArtboard(editor, new Rect({ ...mDefaultRect, fill }), 'rect');
}

export function addEllipseObject(editor: Editor, fill: string): string {
  return placeOnArtboard(editor, new Ellipse({ ...mDefaultEllipse, fill }), 'ellipse');
}
