// Block types supported in the editor
export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bulleted-list'
  | 'numbered-list'
  | 'todo'
  | 'toggle'
  | 'code'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'table'
  | 'image'
  | 'page' // Reference to a sub-page
  | 'bookmark' // Bookmark card with preview
  | 'video' // Video embed
  | 'embed'; // Generic embed (iframe)

// Column types for table blocks
export type ColumnType = 'text' | 'number' | 'select' | 'multi-select' | 'date' | 'checkbox' | 'url';

// Table column definition
export interface TableColumn {
  id: string;
  name: string;
  type: ColumnType;
  width?: number;
  options?: string[]; // For select and multi-select types
}

// Table row data
export interface TableRow {
  id: string;
  cells: Record<string, any>;
}

// Filter conditions
export type FilterOperator = 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'is_empty' | 'is_not_empty' | 'greater_than' | 'less_than';

export interface Filter {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value: any;
}

// Sort configuration
export type SortDirection = 'asc' | 'desc';

export interface Sort {
  columnId: string;
  direction: SortDirection;
}

// View types
export type ViewType = 'table' | 'board' | 'gallery' | 'list';

// Database view configuration
export interface DatabaseView {
  id: string;
  name: string;
  type: ViewType;
  filters: Filter[];
  sorts: Sort[];
  hiddenColumns: string[]; // Column IDs that are hidden in this view
}

// Table data structure
export interface TableData {
  columns: TableColumn[];
  rows: TableRow[];
  views?: DatabaseView[]; // Different views of the same data
  currentViewId?: string; // Active view ID
}

// Image data for image blocks
export interface ImageData {
  src: string; // Image URL or base64 data
  alt?: string; // Alt text
  width?: number; // Width in pixels or percentage
  height?: number; // Height in pixels
  alignment?: 'left' | 'center' | 'right'; // Image alignment
}

// Bookmark data for bookmark blocks
export interface BookmarkData {
  url: string; // URL of the bookmark
  title?: string; // Title of the page
  description?: string; // Description/excerpt
  favicon?: string; // Favicon URL
  image?: string; // Preview image URL
}

// Video data for video blocks
export interface VideoData {
  url: string; // Video URL (YouTube, Vimeo, etc.)
  provider?: 'youtube' | 'vimeo' | 'other'; // Video provider
  embedUrl?: string; // Processed embed URL
}

// Embed data for generic embed blocks
export interface EmbedData {
  url: string; // URL to embed
  html?: string; // Custom embed HTML
  aspectRatio?: string; // Aspect ratio (e.g., "16:9")
}

// Callout styles
export type CalloutStyle = 'info' | 'warning' | 'success' | 'error' | 'default';

// Individual block interface
export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean; // For todo blocks
  collapsed?: boolean; // For toggle blocks
  children?: string[]; // IDs of child blocks for toggle blocks
  indentLevel?: number; // For nested lists
  language?: string; // For code blocks
  tableData?: TableData; // For table blocks
  imageData?: ImageData; // For image blocks
  calloutStyle?: CalloutStyle; // For callout blocks
  calloutIcon?: string; // Custom emoji icon for callout blocks
  pageId?: string; // For page blocks - references another page
  bookmarkData?: BookmarkData; // For bookmark blocks
  videoData?: VideoData; // For video blocks
  embedData?: EmbedData; // For embed blocks
}

// Page cover configuration
export interface PageCover {
  type: 'color' | 'gradient' | 'image';
  value: string; // Color hex, gradient CSS, or image URL/base64
  position?: number; // 0-100, vertical position percentage
}

// Page interface
export interface Page {
  id: string;
  title: string;
  icon?: string; // Emoji or image URL
  cover?: PageCover;
  blocks: Block[];
  parentId?: string; // For nested pages
  children?: string[]; // IDs of child pages
  order: number; // Order within parent's children
  isFavorite?: boolean; // Is page favorited
  isDeleted?: boolean; // Is page in trash
  deletedAt?: number; // When page was deleted
  createdAt: number;
  updatedAt: number;
}

// Application state interface
export interface AppState {
  pages: Record<string, Page>;
  currentPageId: string | null;
  sidebarCollapsed: boolean;
  expandedPages: Set<string>;
  recentPageIds: string[]; // Recently viewed page IDs (max 10)
}

// Block command for slash menu
export interface BlockCommand {
  label: string;
  type: BlockType;
  icon: string;
  keywords: string[];
}
