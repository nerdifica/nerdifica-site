// Mirrors how @nuxt/content turns a markdown file into its `path`, for build-time code that lists
// content without querying the collections (see the #niches-sitemap-data module in nuxt.config.ts).

/**
 * `financas/blog/1.como-calcular.md` -> `financas/blog/como-calcular`; `x/index.md` -> `x`.
 * Numeric ordering prefixes ("1.") are dropped, `index` names its folder, and the result is in NFC
 * so it compares equal to decoded request paths whatever the file system's normalization.
 */
export function contentPathFromFile(relativeFile: string): string {
  return relativeFile
    .replaceAll('\\', '/')
    .replace(/\.md$/i, '')
    .split('/')
    .map((segment) => segment.replace(/^\d+\./, ''))
    .filter((segment, i, all) => !(segment === 'index' && i === all.length - 1))
    .join('/')
    .normalize('NFC')
}
