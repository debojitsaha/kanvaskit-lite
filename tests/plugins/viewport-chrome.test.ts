import { FabricObject } from 'fabric';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { createEditor, getMeta, type Editor, type Result } from '@/core';
import { createObjectsPlugin } from '@/plugins/objects';
import { createViewportPlugin } from '@/plugins/viewport';

const mContainers: HTMLElement[] = [];
const mEditors: Editor[] = [];

function createTestEditor(): Editor {
  const container = document.createElement('div');
  container.style.width = '800px';
  container.style.height = '600px';
  document.body.appendChild(container);
  mContainers.push(container);
  const editor = createEditor({
    container,
    plugins: [createViewportPlugin(), createObjectsPlugin()],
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

interface ChromeDefaults {
  borderColor: string | undefined;
  cornerColor: string | undefined;
  cornerStrokeColor: string | undefined;
}

let mDefaultsBefore: ChromeDefaults = {
  borderColor: undefined,
  cornerColor: undefined,
  cornerStrokeColor: undefined,
};

beforeAll(() => {
  mDefaultsBefore = {
    borderColor: FabricObject.ownDefaults.borderColor,
    cornerColor: FabricObject.ownDefaults.cornerColor,
    cornerStrokeColor: FabricObject.ownDefaults.cornerStrokeColor,
  };
});

afterEach(async () => {
  Object.assign(FabricObject.ownDefaults, mDefaultsBefore);
  for (const editor of mEditors.splice(0)) {
    await editor.dispose();
  }
  for (const container of mContainers.splice(0)) {
    container.remove();
  }
});

describe('viewport plugin: viewport.setChrome', () => {
  it('sets workspace background and selection colours', async () => {
    const editor = createTestEditor();
    unwrap(
      await editor.commands.execute('viewport.setChrome', {
        workspace: '#112233',
        selection: '#445566',
      }),
    );

    expect(editor.canvas.backgroundColor).toBe('#112233');
    expect(editor.canvas.selectionBorderColor).toBe('#445566');
    expect(editor.canvas.selectionColor).toBe('#4455661A');
  });

  it('updates existing objects', async () => {
    const editor = createTestEditor();
    const id = unwrap(await editor.commands.execute('object.addRect'));

    unwrap(
      await editor.commands.execute('viewport.setChrome', {
        workspace: '#112233',
        selection: '#445566',
      }),
    );

    const rect = editor.canvas.getObjects().find((object) => getMeta(object)?.id === id);
    expect(rect?.borderColor).toBe('#445566');
  });

  it('rejects empty colours', async () => {
    const editor = createTestEditor();
    const result = await editor.commands.execute('viewport.setChrome', {
      workspace: '',
      selection: '#445566',
    });
    expect(result.success).toBe(false);
  });
});
