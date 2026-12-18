// Content shapes used by the theme. They match the Strapi content types in
// /strapi/src/api/{project,blog} after media URLs have been resolved.

export interface Media {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
}

// Strapi "Blocks" rich text (https://docs.strapi.io/cms/features/content-type-builder#rich-text-blocks)
export interface TextNode {
  type: 'text';
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}
export interface LinkNode {
  type: 'link';
  url: string;
  children: TextNode[];
}
export type InlineNode = TextNode | LinkNode;
export interface ListItemNode {
  type: 'list-item';
  children: InlineNode[];
}
export interface ListNode {
  type: 'list';
  format: 'ordered' | 'unordered';
  children: (ListItemNode | ListNode)[];
}
export type Block =
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'quote'; children: InlineNode[] }
  | { type: 'code'; children: InlineNode[] }
  | { type: 'image'; image: Media; children?: InlineNode[] }
  | ListNode;

export interface Project {
  name: string;
  slug: string;
  order: number;
  image: Media;
  /** Shown as "Industry" and used to group projects under the home page services. */
  category: string;
  timeline: string;
  scope: string;
  details: Block[];
}

export interface Blog {
  name: string;
  slug: string;
  /** ISO date (YYYY-MM-DD) */
  publishedDate: string;
  readTime: string;
  category: string;
  author: string;
  image: Media;
  details: Block[];
}
