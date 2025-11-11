import { BlockCommand } from '../types';

export const blockCommands: BlockCommand[] = [
  {
    label: 'Text',
    type: 'paragraph',
    icon: '📝',
    keywords: ['text', 'paragraph', 'p']
  },
  {
    label: 'Heading 1',
    type: 'h1',
    icon: '📌',
    keywords: ['h1', 'heading1', 'title', 'big']
  },
  {
    label: 'Heading 2',
    type: 'h2',
    icon: '📍',
    keywords: ['h2', 'heading2', 'subtitle']
  },
  {
    label: 'Heading 3',
    type: 'h3',
    icon: '📎',
    keywords: ['h3', 'heading3', 'small']
  },
  {
    label: 'Bulleted List',
    type: 'bulleted-list',
    icon: '•',
    keywords: ['bullet', 'list', 'ul']
  },
  {
    label: 'Numbered List',
    type: 'numbered-list',
    icon: '1.',
    keywords: ['number', 'numbered', 'ol']
  },
  {
    label: 'To-do',
    type: 'todo',
    icon: '☐',
    keywords: ['todo', 'checkbox', 'check', 'task']
  },
  {
    label: 'Toggle',
    type: 'toggle',
    icon: '▶',
    keywords: ['toggle', 'collaps', 'fold', 'dropdown']
  },
  {
    label: 'Code',
    type: 'code',
    icon: '</>',
    keywords: ['code', 'snippet', 'pre']
  },
  {
    label: 'Quote',
    type: 'quote',
    icon: '💬',
    keywords: ['quote', 'blockquote', 'citation']
  },
  {
    label: 'Callout',
    type: 'callout',
    icon: '💡',
    keywords: ['callout', 'info', 'warning', 'alert', 'notice', 'tip']
  },
  {
    label: 'Divider',
    type: 'divider',
    icon: '―',
    keywords: ['divider', 'line', 'separator', 'hr']
  },
  {
    label: 'Table',
    type: 'table',
    icon: '⊞',
    keywords: ['table', 'grid', 'spreadsheet', 'database']
  },
  {
    label: 'Image',
    type: 'image',
    icon: '🖼️',
    keywords: ['image', 'picture', 'photo', 'img']
  },
  {
    label: 'Page',
    type: 'page',
    icon: '📄',
    keywords: ['page', 'subpage', 'link', 'reference']
  },
  {
    label: 'Bookmark',
    type: 'bookmark',
    icon: '🔖',
    keywords: ['bookmark', 'link', 'url', 'web', 'card']
  },
  {
    label: 'Video',
    type: 'video',
    icon: '🎥',
    keywords: ['video', 'youtube', 'vimeo', 'embed', 'media']
  },
  {
    label: 'Embed',
    type: 'embed',
    icon: '🌐',
    keywords: ['embed', 'iframe', 'external', 'integration']
  }
];

export const searchCommands = (query: string): BlockCommand[] => {
  const lowerQuery = query.toLowerCase();
  return blockCommands.filter(cmd =>
    cmd.label.toLowerCase().includes(lowerQuery) ||
    cmd.keywords.some(kw => kw.includes(lowerQuery))
  );
};
