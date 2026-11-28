import { afterEach, describe, expect, it } from 'vitest';

import { createEditor, getMeta, type Editor, type Result } from '@/core';
import { createObjectsPlugin, type ObjectsPluginOptions } from '@/plugins/objects';

const mContainers: HTMLElement[] = [];
const mEditors: Editor[] = [];

function createTestEditor(options?: ObjectsPluginOptions): Editor {
  const container = document.createElement('div');
  container.style.width = '800px';
  container.style.height = '600px';
  document.body.appendChild(container);
  mContainers.push(container);
  const editor = createEditor({
    container,
    plugins: [createObjectsPlugin(options)],
  });
  mEditors.push(editor);
  return editor;
}

function unwrap<T>(result: Result<T>): T {
  if (!result.success) {
    throw new Error(`${result.error.code}: ${result.error.message}`);
  }
  return result.data;
}

afterEach(async () => {
  for (const editor of mEditors.splice(0)) {
    await editor.dispose();
  }
  for (const container of mContainers.splice(0)) {
    container.remove();
  }
});

describe('objects plugin: default fills', () => {
  it('uses the supplied rectangle fill', async () => {
    const editor = createTestEditor({ fills: { rect: '#123456' } });
    const id = unwrap(await editor.commands.execute('object.addRect'));

    const rect = editor.canvas.getObjects().find((object) => getMeta(object)?.id === id);
    expect(rect?.fill).toBe('#123456');
  });

  it('keeps the built-in rectangle fill when no options are given', async () => {
    const editor = createTestEditor();
    const id = unwrap(await editor.commands.execute('object.addRect'));

    const rect = editor.canvas.getObjects().find((object) => getMeta(object)?.id === id);
    expect(rect?.fill).toBe('#6366f1');
  });
});
