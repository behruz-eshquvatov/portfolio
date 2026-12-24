// Next.js prefixes bundled assets automatically. Public files and plain anchors need the same prefix.
export function sitePath(path: `/${string}`) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH}${path}`;
}
