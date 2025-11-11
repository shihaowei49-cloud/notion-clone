import React, { useState } from 'react';
import { Page, Block, BlockType, TableData, ImageData, BookmarkData, VideoData, EmbedData, PageCover } from '../../types';
import { generateId } from '../../utils/storage';
import BlockComponent from '../blocks/BlockComponent';
import SlashMenu from './SlashMenu';
import MentionMenu from './MentionMenu';
import FloatingToolbar from '../toolbar/FloatingToolbar';
import InlineFormatMenu from '../toolbar/InlineFormatMenu';
import PageHeader from '../page-header/PageHeader';
import Breadcrumb from '../breadcrumb/Breadcrumb';
import Backlinks from '../backlinks/Backlinks';
import ExportMenu from '../export/ExportMenu';
import './Editor.css';

interface EditorProps {
  page: Page;
  allPages: Record<string, Page>;
  onUpdatePage: (page: Page) => void;
  onSelectPage: (pageId: string) => void;
  onCreateSubPage: (parentPageId: string) => string;
}

const Editor: React.FC<EditorProps> = ({ page, allPages, onUpdatePage, onSelectPage, onCreateSubPage }) => {
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [currentBlockId, setCurrentBlockId] = useState<string | null>(null);
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);
  const [dragOverBlockId, setDragOverBlockId] = useState<string | null>(null);

  const handleBlockUpdate = (id: string, content: string) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, content } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleBlockDelete = (id: string) => {
    if (page.blocks.length === 1) return; // Keep at least one block

    const blockIndex = page.blocks.findIndex(b => b.id === id);
    const updatedBlocks = page.blocks.filter(block => block.id !== id);
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });

    // Focus previous block if exists
    if (blockIndex > 0) {
      setTimeout(() => {
        const prevBlock = updatedBlocks[blockIndex - 1];
        const element = document.querySelector(`[data-block-id="${prevBlock.id}"]`);
        if (element) {
          (element as HTMLElement).focus();
        }
      }, 0);
    }
  };

  const handleNewBlock = (afterId: string) => {
    const blockIndex = page.blocks.findIndex(b => b.id === afterId);
    const newBlock: Block = {
      id: generateId(),
      type: 'paragraph',
      content: ''
    };

    const updatedBlocks = [
      ...page.blocks.slice(0, blockIndex + 1),
      newBlock,
      ...page.blocks.slice(blockIndex + 1)
    ];

    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });

    // Focus new block
    setTimeout(() => {
      const element = document.querySelector(`[data-block-id="${newBlock.id}"]`);
      if (element) {
        (element as HTMLElement).focus();
      }
    }, 0);
  };

  const handleTypeChange = (id: string, type: BlockType) => {
    const updatedBlocks = page.blocks.map(block => {
      if (block.id === id) {
        const updatedBlock: Block = {
          ...block,
          type,
          content: block.content.replace(/^\/.*/, '')
        };

        // Initialize table data if changing to table type
        if (type === 'table') {
          updatedBlock.tableData = {
            columns: [
              { id: generateId(), name: 'Name', type: 'text', width: 200 },
              { id: generateId(), name: 'Type', type: 'select', width: 150, options: ['Option 1', 'Option 2'] },
              { id: generateId(), name: 'Status', type: 'checkbox', width: 100 }
            ],
            rows: [
              {
                id: generateId(),
                cells: {}
              },
              {
                id: generateId(),
                cells: {}
              },
              {
                id: generateId(),
                cells: {}
              }
            ]
          };

          // Initialize empty cells for each row
          updatedBlock.tableData.columns.forEach(col => {
            updatedBlock.tableData!.rows.forEach(row => {
              row.cells[col.id] = col.type === 'checkbox' ? false : '';
            });
          });
        }

        // Initialize callout data if changing to callout type
        if (type === 'callout') {
          updatedBlock.calloutStyle = 'info';
          updatedBlock.calloutIcon = '💡';
        }

        // Create sub-page if changing to page type
        if (type === 'page') {
          const subPageId = onCreateSubPage(page.id);
          updatedBlock.pageId = subPageId;
        }

        return updatedBlock;
      }
      return block;
    });

    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
    setShowSlashMenu(false);
    setSlashQuery('');

    // Refocus block
    setTimeout(() => {
      const element = document.querySelector(`[data-block-id="${id}"]`);
      if (element) {
        (element as HTMLElement).focus();
      }
    }, 0);
  };

  const handleToggleTodo = (id: string) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, checked: !block.checked } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleToggleCollapse = (id: string) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, collapsed: !block.collapsed } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleMentionSelect = (id: string, pageId: string, pageTitle: string) => {
    const block = page.blocks.find(b => b.id === id);
    if (!block) return;

    // Replace @query with page link markdown format
    const mentionPattern = new RegExp(`@${mentionQuery}$`);
    const newContent = block.content.replace(mentionPattern, `@[${pageTitle}](${pageId})`);

    const updatedBlocks = page.blocks.map(b =>
      b.id === id ? { ...b, content: newContent } : b
    );

    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
    setShowMentionMenu(false);
    setMentionQuery('');

    // Refocus block
    setTimeout(() => {
      const element = document.querySelector(`[data-block-id="${id}"]`);
      if (element) {
        (element as HTMLElement).focus();
        // Move cursor to end
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(element);
        range.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }, 0);
  };

  const handleMoveUp = (id: string) => {
    const index = page.blocks.findIndex(b => b.id === id);
    if (index > 0) {
      const updatedBlocks = [...page.blocks];
      [updatedBlocks[index - 1], updatedBlocks[index]] =
        [updatedBlocks[index], updatedBlocks[index - 1]];
      onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
    }
  };

  const handleMoveDown = (id: string) => {
    const index = page.blocks.findIndex(b => b.id === id);
    if (index < page.blocks.length - 1) {
      const updatedBlocks = [...page.blocks];
      [updatedBlocks[index], updatedBlocks[index + 1]] =
        [updatedBlocks[index + 1], updatedBlocks[index]];
      onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
    }
  };

  const handleIndent = (id: string) => {
    const updatedBlocks = page.blocks.map(block => {
      if (block.id === id) {
        const currentLevel = block.indentLevel || 0;
        // Max indent level is 3
        if (currentLevel < 3) {
          return { ...block, indentLevel: currentLevel + 1 };
        }
      }
      return block;
    });
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleOutdent = (id: string) => {
    const updatedBlocks = page.blocks.map(block => {
      if (block.id === id) {
        const currentLevel = block.indentLevel || 0;
        if (currentLevel > 0) {
          return { ...block, indentLevel: currentLevel - 1 };
        }
      }
      return block;
    });
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleTitleChange = (e: React.FormEvent<HTMLHeadingElement>) => {
    const newTitle = e.currentTarget.textContent || 'Untitled';
    onUpdatePage({ ...page, title: newTitle, updatedAt: Date.now() });
  };

  const handleLanguageChange = (id: string, language: string) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, language } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleTableDataChange = (id: string, tableData: TableData) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, tableData } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleImageDataChange = (id: string, imageData: ImageData) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, imageData } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleBookmarkDataChange = (id: string, bookmarkData: BookmarkData) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, bookmarkData } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleVideoDataChange = (id: string, videoData: VideoData) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, videoData } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleEmbedDataChange = (id: string, embedData: EmbedData) => {
    const updatedBlocks = page.blocks.map(block =>
      block.id === id ? { ...block, embedData } : block
    );
    onUpdatePage({ ...page, blocks: updatedBlocks, updatedAt: Date.now() });
  };

  const handleDragStart = (id: string) => {
    setDraggedBlockId(id);
  };

  const handleDragEnd = () => {
    setDraggedBlockId(null);
    setDragOverBlockId(null);
  };

  const handleDragOver = (id: string) => {
    if (draggedBlockId && draggedBlockId !== id) {
      setDragOverBlockId(id);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();

    if (!draggedBlockId || !dragOverBlockId || draggedBlockId === dragOverBlockId) {
      return;
    }

    const draggedIndex = page.blocks.findIndex(b => b.id === draggedBlockId);
    const targetIndex = page.blocks.findIndex(b => b.id === dragOverBlockId);

    if (draggedIndex === -1 || targetIndex === -1) {
      return;
    }

    const newBlocks = [...page.blocks];
    const [draggedBlock] = newBlocks.splice(draggedIndex, 1);
    newBlocks.splice(targetIndex, 0, draggedBlock);

    onUpdatePage({ ...page, blocks: newBlocks, updatedAt: Date.now() });
    setDraggedBlockId(null);
    setDragOverBlockId(null);
  };

  const handleFormat = (command: string, value?: string) => {
    // Update page to trigger save
    onUpdatePage({ ...page, updatedAt: Date.now() });
  };

  const handleUpdateIcon = (icon: string) => {
    onUpdatePage({ ...page, icon, updatedAt: Date.now() });
  };

  const handleUpdateCover = (cover: PageCover | null) => {
    onUpdatePage({ ...page, cover: cover || undefined, updatedAt: Date.now() });
  };

  // Filter blocks to hide children of collapsed toggle blocks
  const getVisibleBlocks = () => {
    const visibleBlocks: Block[] = [];
    const blocks = page.blocks;

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      visibleBlocks.push(block);

      // If this is a collapsed toggle block, skip its children
      if (block.type === 'toggle' && block.collapsed) {
        const toggleIndent = block.indentLevel || 0;
        let j = i + 1;

        // Skip all blocks that are children of this toggle
        // (blocks with higher indent level immediately following)
        while (j < blocks.length) {
          const nextBlock = blocks[j];
          const nextIndent = nextBlock.indentLevel || 0;

          // If we hit a block at the same or lower indent level, stop
          if (nextIndent <= toggleIndent) {
            break;
          }

          j++;
        }

        // Jump to the block after all children
        i = j - 1;
      }
    }

    return visibleBlocks;
  };

  return (
    <div className="editor">
      <FloatingToolbar onFormat={handleFormat} />
      <InlineFormatMenu onFormat={handleFormat} />
      <div className="editor-content">
        <PageHeader
          page={page}
          onUpdateIcon={handleUpdateIcon}
          onUpdateCover={handleUpdateCover}
        />
        <div className="editor-top-bar">
          <Breadcrumb
            currentPage={page}
            allPages={allPages}
            onNavigate={onSelectPage}
          />
          <ExportMenu page={page} allPages={allPages} />
        </div>
        <h1
          className="page-title"
          contentEditable
          suppressContentEditableWarning
          onInput={handleTitleChange}
          data-placeholder="Untitled"
        >
          {page.title}
        </h1>

        <div className="blocks-container" onDrop={handleDrop}>
          {getVisibleBlocks().map(block => (
            <div key={block.id} data-block-id={block.id}>
              <BlockComponent
                block={block}
                onUpdate={handleBlockUpdate}
                onDelete={handleBlockDelete}
                onNewBlock={handleNewBlock}
                onTypeChange={handleTypeChange}
                onToggleTodo={handleToggleTodo}
                onToggleCollapse={handleToggleCollapse}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onIndent={handleIndent}
                onOutdent={handleOutdent}
                onLanguageChange={handleLanguageChange}
                onTableDataChange={handleTableDataChange}
                onImageDataChange={handleImageDataChange}
                onBookmarkDataChange={handleBookmarkDataChange}
                onVideoDataChange={handleVideoDataChange}
                onEmbedDataChange={handleEmbedDataChange}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragOver={handleDragOver}
                isDragging={draggedBlockId === block.id}
                isDragOver={dragOverBlockId === block.id}
                showSlashMenu={showSlashMenu && currentBlockId === block.id}
                onSlashCommand={(show) => {
                  setShowSlashMenu(show);
                  setCurrentBlockId(block.id);
                }}
                slashQuery={slashQuery}
                onSlashQueryChange={setSlashQuery}
                showMentionMenu={showMentionMenu && currentBlockId === block.id}
                onMentionCommand={(show) => {
                  setShowMentionMenu(show);
                  setCurrentBlockId(block.id);
                }}
                mentionQuery={mentionQuery}
                onMentionQueryChange={setMentionQuery}
                allPages={allPages}
                onSelectPage={onSelectPage}
              />
              {showSlashMenu && currentBlockId === block.id && (
                <SlashMenu
                  query={slashQuery}
                  onSelect={(type) => handleTypeChange(block.id, type)}
                  onClose={() => {
                    setShowSlashMenu(false);
                    setSlashQuery('');
                  }}
                />
              )}
              {showMentionMenu && currentBlockId === block.id && (
                <MentionMenu
                  query={mentionQuery}
                  allPages={allPages}
                  currentPageId={page.id}
                  onSelect={(pageId, pageTitle) => handleMentionSelect(block.id, pageId, pageTitle)}
                  onClose={() => {
                    setShowMentionMenu(false);
                    setMentionQuery('');
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Backlinks Section */}
        <Backlinks
          currentPageId={page.id}
          allPages={allPages}
          onSelectPage={onSelectPage}
        />
      </div>
    </div>
  );
};

export default Editor;
