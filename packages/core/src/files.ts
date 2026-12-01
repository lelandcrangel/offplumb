import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Where token and stylesheet text comes from: the disk, or the disk as it was before a diff. */
export interface FileView {
  exists(path: string): boolean;
  read(path: string): string;
  /** The path itself if it's a file, or every file under it. Undefined if it isn't there. */
  list(path: string): string[] | undefined;
}

export const disk: FileView = {
  exists: existsSync,
  read: (path) => readFileSync(path, 'utf8'),
  list: (path) => {
    if (!existsSync(path)) return undefined;
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .flatMap((entry) => disk.list(join(path, entry.name)) ?? []);
  },
};

/** True for a file that a package manager put there. */
export const isPackage = (file: string) => /[\\/]node_modules[\\/]/.test(file);
