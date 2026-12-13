/**
 * Team order and photos. To add a missing photo: drop a square image in
 * src/assets/team/ named <id>.jpg or <id>.png, then run `npm run build`.
 * Ids: mohammed, hamza, shihab, abdulrahman, ali.
 */
const files = import.meta.glob('../assets/team/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' }) as Record<string, string>;

export const teamOrder = ['mohammed', 'hamza', 'shihab', 'abdulrahman', 'ali'] as const;

export const teamPhoto = (id: string): string | undefined =>
  Object.entries(files).find(([path]) => path.split('/').pop()!.startsWith(`${id}.`))?.[1];
