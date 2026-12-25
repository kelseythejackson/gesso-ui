// The release the home page points at: the CDN snippet in the hero and the version in the header
// and footer. It must be a version npm already has, so it isn't read from package.json, which
// changes before the release is published. After a release, change it here, in get-started.mdx,
// and in README.md.
export const release = '0.5.1';

const cdn = `https://cdn.jsdelivr.net/npm/staple-ui@${release}/dist/cdn`;

/** The two files a page needs, as in README.md, "Use from a CDN". */
export const cdnTokens = `${cdn}/tokens.css`;
export const cdnAutoloader = `${cdn}/autoloader.js`;

/** What the hero's Copy button copies. */
export const cdnSnippet = `<link rel="stylesheet" href="${cdnTokens}">
<script type="module" src="${cdnAutoloader}"></script>`;
