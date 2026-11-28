import type { EditorPlugin } from '@/core';
import { createArrangePlugin } from '@/plugins/arrange';
import { createIoPlugin } from '@/plugins/io';
import { createLayersPlugin } from '@/plugins/layers';
import { createObjectsPlugin, type ObjectsPluginOptions } from '@/plugins/objects';
import { createShortcutsPlugin } from '@/plugins/shortcuts';
import { createViewportPlugin } from '@/plugins/viewport';

export type { ObjectFills, ObjectsPluginOptions } from '@/plugins/objects';

export {
  createArrangePlugin,
  createIoPlugin,
  createLayersPlugin,
  createObjectsPlugin,
  createShortcutsPlugin,
  createViewportPlugin,
};

export interface LitePluginsOptions {
  objects?: ObjectsPluginOptions;
}

export function createLitePlugins(options: LitePluginsOptions = {}): EditorPlugin[] {
  return [
    createViewportPlugin(),
    createObjectsPlugin(options.objects ?? {}),
    createArrangePlugin(),
    createLayersPlugin(),
    createIoPlugin(),
    createShortcutsPlugin(),
  ];
}
