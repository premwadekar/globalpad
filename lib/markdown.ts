import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';

marked.setOptions({ breaks: true, gfm: true });

/**
 * Renders user-authored markdown to HTML and sanitizes it before it's ever
 * dangerouslySetInnerHTML'd into the page. Since every room is editable by
 * anyone with the link, the preview pane is a real XSS surface — this is
 * the one line standing between "markdown preview" and "stored XSS".
 */
export function renderMarkdown(content: string): string {
  const rawHtml = marked.parse(content || '') as string;
  return DOMPurify.sanitize(rawHtml);
}
