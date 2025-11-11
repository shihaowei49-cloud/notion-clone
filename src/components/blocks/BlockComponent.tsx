import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Block, BlockType, TableData, ImageData, BookmarkData, VideoData, EmbedData, Page } from '../../types';
import CodeBlock from './CodeBlock';
import DatabaseBlock from '../table/DatabaseBlock';
import ImageBlock from './ImageBlock';
import BookmarkBlock from './BookmarkBlock';
import VideoBlock from './VideoBlock';
import './BlockComponent.css';
import './CodeBlock.css';

interface BlockComponentProps {
  block: Block;
  onUpdate: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onNewBlock: (afterId: string) => void;
  onTypeChange: (id: string, type: BlockType) => void;
  onToggleTodo: (id: string) => void;
  onToggleCollapse: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onIndent: (id: string) => void;
  onOutdent: (id: string) => void;
  onLanguageChange?: (id: string, language: string) => void;
  onTableDataChange?: (id: string, tableData: TableData) => void;
  onImageDataChange?: (id: string, imageData: ImageData) => void;
  onBookmarkDataChange?: (id: string, bookmarkData: BookmarkData) => void;
  onVideoDataChange?: (id: string, videoData: VideoData) => void;
  onEmbedDataChange?: (id: string, embedData: EmbedData) => void;
  onDragStart?: (id: string) => void;
  onDragEnd?: () => void;
  onDragOver?: (id: string) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
  showSlashMenu: boolean;
  onSlashCommand: (show: boolean) => void;
  slashQuery: string;
  onSlashQueryChange: (query: string) => void;
  showMentionMenu: boolean;
  onMentionCommand: (show: boolean) => void;
  mentionQuery: string;
  onMentionQueryChange: (query: string) => void;
  allPages: Record<string, Page>;
  onSelectPage: (pageId: string) => void;
}

const BlockComponent: React.FC<BlockComponentProps> = ({
  block,
  onUpdate,
  onDelete,
  onNewBlock,
  onTypeChange,
  onToggleTodo,
  onToggleCollapse,
  onMoveUp,
  onMoveDown,
  onIndent,
  onOutdent,
  onLanguageChange,
  onTableDataChange,
  onImageDataChange,
  onBookmarkDataChange,
  onVideoDataChange,
  onEmbedDataChange,
  onDragStart,
  onDragEnd,
  onDragOver,
  isDragging,
  isDragOver,
  showSlashMenu,
  onSlashCommand,
  slashQuery,
  onSlashQueryChange,
  showMentionMenu,
  onMentionCommand,
  mentionQuery,
  onMentionQueryChange,
  allPages,
  onSelectPage
}) => {
  const [content, setContent] = useState(block.content);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setContent(block.content);
  }, [block.content]);

  // Parse content and render page links
  const renderContentWithLinks = (text: string): (string | React.ReactElement)[] | string => {
    // Match @[PageTitle](pageId) pattern
    const linkPattern = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const parts: (string | React.ReactElement)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = linkPattern.exec(text)) !== null) {
      // Add text before the link
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      // Add the link
      const pageTitle = match[1];
      const pageId = match[2];
      const page = allPages[pageId];

      parts.push(
        <span
          key={`link-${match.index}`}
          className="page-link"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelectPage(pageId);
          }}
          contentEditable={false}
        >
          <span className="page-link-icon">{page?.icon || '📄'}</span>
          <span className="page-link-title">{pageTitle}</span>
        </span>
      );

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.textContent || '';
    setContent(newContent);
    onUpdate(block.id, newContent);

    // Check for slash command
    if (newContent.startsWith('/')) {
      onSlashCommand(true);
      onSlashQueryChange(newContent.substring(1));
      onMentionCommand(false);
      onMentionQueryChange('');
    }
    // Check for mention command
    else {
      onSlashCommand(false);
      onSlashQueryChange('');

      // Check if content ends with @ followed by characters
      const mentionMatch = newContent.match(/@(\w*)$/);
      if (mentionMatch) {
        onMentionCommand(true);
        onMentionQueryChange(mentionMatch[1]);
      } else {
        onMentionCommand(false);
        onMentionQueryChange('');
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Tab - increase indent
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      onIndent(block.id);
      return;
    }

    // Shift+Tab - decrease indent
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      onOutdent(block.id);
      return;
    }

    // For divider, Enter should create a new paragraph block
    if (block.type === 'divider' && e.key === 'Enter') {
      e.preventDefault();
      onNewBlock(block.id);
      return;
    }

    // Enter key - create new block
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onNewBlock(block.id);
    }

    // Backspace on empty block - delete block
    if (e.key === 'Backspace' && (content === '' || block.type === 'divider')) {
      e.preventDefault();
      onDelete(block.id);
    }

    // Arrow up - move to previous block
    if (e.key === 'ArrowUp' && e.metaKey) {
      e.preventDefault();
      onMoveUp(block.id);
    }

    // Arrow down - move to next block
    if (e.key === 'ArrowDown' && e.metaKey) {
      e.preventDefault();
      onMoveDown(block.id);
    }
  };

  const renderContent = () => {
    const commonProps = {
      ref: contentRef,
      contentEditable: true,
      suppressContentEditableWarning: true,
      onInput: handleInput,
      onKeyDown: handleKeyDown,
      className: `block-content ${block.type}`,
      'data-placeholder': getPlaceholder(block.type)
    };

    switch (block.type) {
      case 'h1':
        return <h1 {...commonProps}>{renderContentWithLinks(content)}</h1>;
      case 'h2':
        return <h2 {...commonProps}>{renderContentWithLinks(content)}</h2>;
      case 'h3':
        return <h3 {...commonProps}>{renderContentWithLinks(content)}</h3>;
      case 'bulleted-list':
        return (
          <div className="list-item bulleted">
            <span className="bullet">•</span>
            <div {...commonProps}>{renderContentWithLinks(content)}</div>
          </div>
        );
      case 'numbered-list':
        return (
          <div className="list-item numbered">
            <span className="number">1.</span>
            <div {...commonProps}>{renderContentWithLinks(content)}</div>
          </div>
        );
      case 'todo':
        return (
          <div className="list-item todo">
            <input
              type="checkbox"
              checked={block.checked || false}
              onChange={() => onToggleTodo(block.id)}
            />
            <div
              {...commonProps}
              className={`${commonProps.className} ${block.checked ? 'checked' : ''}`}
            >
              {renderContentWithLinks(content)}
            </div>
          </div>
        );
      case 'toggle':
        return (
          <div className="toggle-item">
            <button
              className={`toggle-icon ${block.collapsed ? 'collapsed' : ''}`}
              onClick={() => onToggleCollapse(block.id)}
            >
              {block.collapsed ? '▶' : '▼'}
            </button>
            <div {...commonProps}>
              {renderContentWithLinks(content)}
            </div>
          </div>
        );
      case 'code':
        return (
          <CodeBlock
            content={content}
            language={block.language}
            onUpdate={(newContent) => {
              setContent(newContent);
              onUpdate(block.id, newContent);
            }}
            onLanguageChange={(language) => {
              if (onLanguageChange) {
                onLanguageChange(block.id, language);
              }
            }}
            onKeyDown={handleKeyDown as any}
          />
        );
      case 'quote':
        return (
          <blockquote className="block-quote">
            <div {...commonProps}>{renderContentWithLinks(content)}</div>
          </blockquote>
        );
      case 'callout':
        const calloutStyle = block.calloutStyle || 'default';
        const calloutIcon = block.calloutIcon || getDefaultCalloutIcon(calloutStyle);
        return (
          <div className={`block-callout callout-${calloutStyle}`}>
            <div className="callout-icon">{calloutIcon}</div>
            <div {...commonProps} className="callout-content">{renderContentWithLinks(content)}</div>
          </div>
        );
      case 'divider':
        return <hr className="block-divider" />;
      case 'table':
        if (block.tableData && onTableDataChange) {
          return (
            <DatabaseBlock
              tableData={block.tableData}
              onUpdate={(tableData) => onTableDataChange(block.id, tableData)}
            />
          );
        }
        return <div>Loading table...</div>;
      case 'image':
        if (onImageDataChange) {
          return (
            <ImageBlock
              imageData={block.imageData}
              onUpdate={(imageData) => onImageDataChange(block.id, imageData)}
            />
          );
        }
        return <div>Image block</div>;
      case 'page':
        if (block.pageId) {
          const referencedPage = allPages[block.pageId];
          if (referencedPage) {
            return (
              <div
                className="page-block"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPage(block.pageId!);
                }}
              >
                <span className="page-block-icon">{referencedPage.icon || '📄'}</span>
                <span className="page-block-title">{referencedPage.title}</span>
              </div>
            );
          }
        }
        return <div className="page-block-empty">Select a page...</div>;
      case 'bookmark':
        if (onBookmarkDataChange) {
          return (
            <BookmarkBlock
              data={block.bookmarkData}
              onUpdate={(bookmarkData) => onBookmarkDataChange(block.id, bookmarkData)}
            />
          );
        }
        return <div>Bookmark block</div>;
      case 'video':
        if (onVideoDataChange) {
          return (
            <VideoBlock
              data={block.videoData}
              onUpdate={(videoData) => onVideoDataChange(block.id, videoData)}
            />
          );
        }
        return <div>Video block</div>;
      case 'embed':
        if (onEmbedDataChange && block.embedData) {
          return (
            <div className="embed-block">
              <iframe
                src={block.embedData.url}
                frameBorder="0"
                className="embed-iframe"
                style={{ aspectRatio: block.embedData.aspectRatio || '16/9' }}
                title="Embedded content"
              />
            </div>
          );
        }
        return <div>Embed block</div>;
      default:
        return <p {...commonProps}>{renderContentWithLinks(content)}</p>;
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', block.id);
    if (onDragStart) {
      onDragStart(block.id);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (onDragOver) {
      onDragOver(block.id);
    }
  };

  const indentLevel = block.indentLevel || 0;
  const indentPx = indentLevel * 24; // 24px per indent level

  return (
    <div
      className={`block-wrapper ${block.type} ${isDragging ? 'dragging' : ''} ${isDragOver ? 'drag-over' : ''}`}
      style={{ paddingLeft: `${indentPx}px` }}
      draggable={block.type !== 'divider'}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <div className="drag-handle">⋮⋮</div>
      {renderContent()}
    </div>
  );
};

const getPlaceholder = (type: BlockType): string => {
  switch (type) {
    case 'h1':
      return 'Heading 1';
    case 'h2':
      return 'Heading 2';
    case 'h3':
      return 'Heading 3';
    case 'bulleted-list':
      return 'List item';
    case 'numbered-list':
      return 'List item';
    case 'todo':
      return 'To-do';
    case 'toggle':
      return 'Toggle';
    case 'code':
      return 'Code';
    case 'quote':
      return 'Quote';
    case 'callout':
      return 'Callout text';
    case 'divider':
      return '';
    case 'table':
      return '';
    case 'image':
      return '';
    case 'page':
      return '';
    default:
      return "Type '/' for commands";
  }
};

const getDefaultCalloutIcon = (style: string): string => {
  switch (style) {
    case 'info':
      return '💡';
    case 'warning':
      return '⚠️';
    case 'success':
      return '✅';
    case 'error':
      return '❌';
    default:
      return '📝';
  }
};

export default BlockComponent;
