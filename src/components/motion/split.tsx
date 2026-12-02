import React, {
  Fragment,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

/**
 * Splits React children into word tokens while keeping inline styling.
 *
 * `Reimagine <em>any</em> space` → word("Reimagine"), space, word(<em>any</em>), ...
 *
 * Inline host elements (span, em, strong, ...) are re-applied around every
 * piece of text they contained, so a styled phrase becomes several words that
 * each carry the styling. Text that touches across an element boundary with no
 * whitespace (`<span>Luxury</span>.`) stays one word, so punctuation can never
 * wrap onto its own line. A non-breaking space (&nbsp;) is not a split point,
 * so `to&nbsp;Know` stays one word that never wraps apart. Anything else
 * (icons, links, components) becomes a single atomic token.
 *
 * Wrappers are cloned per word, so avoid splitting through elements that carry
 * an id, a ref, or box styling meant to surround the whole phrase.
 */

type Wrapper = ReactElement<{ children?: ReactNode }>;

type Segment =
  | { kind: "text"; text: string; wrap: Wrapper[] }
  | { kind: "br" }
  | { kind: "atom"; node: ReactNode; wrap: Wrapper[] };

export type Token =
  | { type: "word"; content: ReactNode[] }
  | { type: "space"; content: ReactNode }
  | { type: "atom"; content: ReactNode }
  | { type: "br" };

const INLINE_TAGS = new Set([
  "span",
  "em",
  "strong",
  "b",
  "i",
  "u",
  "mark",
  "small",
  "sup",
  "sub",
  "abbr",
]);

function collect(node: ReactNode, wrap: Wrapper[], out: Segment[]) {
  if (node == null || typeof node === "boolean") return;
  if (typeof node === "string" || typeof node === "number") {
    out.push({ kind: "text", text: String(node), wrap });
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) collect(child, wrap, out);
    return;
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (node.type === Fragment) {
      collect(node.props.children, wrap, out);
      return;
    }
    if (node.type === "br") {
      out.push({ kind: "br" });
      return;
    }
    if (typeof node.type === "string" && INLINE_TAGS.has(node.type)) {
      collect(node.props.children, [...wrap, node], out);
      return;
    }
  }
  out.push({ kind: "atom", node, wrap });
}

function wrapIn(content: ReactNode, wrap: Wrapper[], key: string): ReactNode {
  if (!wrap.length) return <Fragment key={key}>{content}</Fragment>;
  return wrap.reduceRight<ReactNode>(
    (inner, el, i) => cloneElement(el, i === 0 ? { key } : {}, inner),
    content
  );
}

export function tokenize(children: ReactNode): Token[] {
  const segments: Segment[] = [];
  collect(children, [], segments);

  const tokens: Token[] = [];
  let pieces: ReactNode[] = [];
  let k = 0;

  const flush = () => {
    if (pieces.length) {
      tokens.push({ type: "word", content: pieces });
      pieces = [];
    }
  };

  for (const seg of segments) {
    if (seg.kind === "br") {
      flush();
      tokens.push({ type: "br" });
      continue;
    }
    if (seg.kind === "atom") {
      flush();
      tokens.push({ type: "atom", content: wrapIn(seg.node, seg.wrap, `a${k++}`) });
      continue;
    }
    for (const part of seg.text.split(/([^\S\u00A0]+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        flush();
        tokens.push({ type: "space", content: wrapIn(" ", seg.wrap, `s${k++}`) });
      } else {
        pieces.push(wrapIn(part, seg.wrap, `p${k++}`));
      }
    }
  }
  flush();

  return tokens;
}
