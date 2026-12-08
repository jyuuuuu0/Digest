/** "storybook v11.0.3" → "v11.0.3", "pnpm pnpm 12.28" → "12.28". 못 찾으면 null */
export function versionOf(title: string) {
  const all = title.match(/v?\d+(?:\.\d+)+(?:[-+][\w.]+)?/g);
  return all ? all[all.length - 1] : null;
}

/** "vercel/next.js" → "next.js" */
export function repoName(source: string) {
  return source.split("/").pop() ?? source;
}
