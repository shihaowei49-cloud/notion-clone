import React, { useState } from 'react';
import { Page } from '../../types';
import './PageItem.css';

interface PageItemSimpleProps {
  page: Page;
  allPages: Record<string, Page>;
  isSelected: boolean;
  expandedPages: Set<string>;
  currentPageId: string | null;
  onSelectPage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, newTitle: string) => void;
  onToggleExpand: (pageId: string) => void;
  onToggleFavorite?: (pageId: string) => void;
  onCreateSubPage?: (parentPageId: string) => string;
  onDuplicatePage?: (pageId: string) => string;
  onReorderPages?: (draggedPageId: string, targetPageId: string, position: 'before' | 'after' | 'inside') => void;
  showFavorite?: boolean;
  level?: number;
}

const PageItemSimple: React.FC<PageItemSimpleProps> = ({
  page,
  allPages,
  isSelected,
  expandedPages,
  currentPageId,
  onSelectPage,
  onDeletePage,
  onRenamePage,
  onToggleExpand,
  onToggleFavorite,
  onCreateSubPage,
  onDuplicatePage,
  onReorderPages,
  showFavorite = false,
  level = 0
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(page.title);
  const [showMenu, setShowMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [dragOver, setDragOver] = useState<'before' | 'after' | 'inside' | null>(null);

  const childPages = Object.values(allPages)
    .filter(p => p.parentId === page.id)
    .sort((a, b) => a.order - b.order);
  const hasChildren = childPages.length > 0;
  const isExpanded = expandedPages.has(page.id);

  const handleRename = () => {
    if (editTitle.trim()) {
      onRenamePage(page.id, editTitle);
    }
    setIsEditing(false);
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${page.title}"?`)) {
      onDeletePage(page.id);
      setShowMenu(false);
    }
  };

  const handleAddSubPage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCreateSubPage) {
      onCreateSubPage(page.id);
      // Auto expand parent to show new child
      if (!expandedPages.has(page.id)) {
        onToggleExpand(page.id);
      }
    }
  };

  const handleDuplicate = () => {
    if (onDuplicatePage) {
      onDuplicatePage(page.id);
    }
    setShowMenu(false);
    setContextMenuPos(null);
  };

  const handleCopyLink = () => {
    // Copy page ID as a link (in real Notion this would be a URL)
    navigator.clipboard.writeText(`notion://page/${page.id}`);
    setShowMenu(false);
    setContextMenuPos(null);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setShowMenu(false);
  };

  // Close context menu when clicking outside
  React.useEffect(() => {
    if (contextMenuPos) {
      const handleClickOutside = () => setContextMenuPos(null);
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenuPos]);

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', page.id);
    // Add a slight delay to allow the drag image to render
    setTimeout(() => {
      (e.target as HTMLElement).classList.add('dragging');
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).classList.remove('dragging');
    setDragOver(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onReorderPages) return;

    const draggedPageId = e.dataTransfer.getData('text/plain');
    if (draggedPageId === page.id) {
      setDragOver(null);
      return;
    }

    // Determine drop position based on mouse position
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;

    if (y < height * 0.25) {
      setDragOver('before');
    } else if (y > height * 0.75) {
      setDragOver('after');
    } else {
      setDragOver('inside');
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    // Only clear if we're leaving the page-item itself, not its children
    if (e.currentTarget === e.target) {
      setDragOver(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const draggedPageId = e.dataTransfer.getData('text/plain');
    if (draggedPageId && draggedPageId !== page.id && onReorderPages && dragOver) {
      onReorderPages(draggedPageId, page.id, dragOver);

      // Auto expand if dropped inside
      if (dragOver === 'inside' && !expandedPages.has(page.id)) {
        onToggleExpand(page.id);
      }
    }

    setDragOver(null);
  };

  return (
    <div className="page-item-wrapper">
      <div
        className={`page-item ${isSelected ? 'selected' : ''} ${dragOver ? `drag-over-${dragOver}` : ''}`}
        style={{ paddingLeft: `${12 + level * 16}px` }}
        draggable={!isEditing}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onContextMenu={handleContextMenu}
      >
        {hasChildren && (
          <button
            className="expand-icon"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(page.id);
            }}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        )}

        <div className="page-item-content" onClick={() => onSelectPage(page.id)}>
          <span className="page-icon">{page.icon || '📄'}</span>
          {isEditing ? (
            <input
              className="page-title-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') setIsEditing(false);
              }}
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="page-title">{page.title}</span>
          )}
        </div>

        <div className="page-item-actions">
          {isHovered && onCreateSubPage && (
            <button
              className="quick-action-btn add-subpage-btn"
              onClick={handleAddSubPage}
              title="Add a page inside"
            >
              +
            </button>
          )}
          {isHovered && (
            <button
              className="menu-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
            >
              ⋯
            </button>
          )}
          {showMenu && (
            <div className="page-menu">
              <button onClick={() => { setIsEditing(true); setShowMenu(false); }}>
                Rename
              </button>
              {onDuplicatePage && (
                <button onClick={handleDuplicate}>
                  Duplicate
                </button>
              )}
              <button onClick={handleDelete} className="delete-btn">
                Delete
              </button>
              {onToggleFavorite && (
                <button onClick={() => { onToggleFavorite(page.id); setShowMenu(false); }}>
                  {page.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right-click context menu */}
        {contextMenuPos && (
          <div
            className="context-menu"
            style={{
              position: 'fixed',
              top: contextMenuPos.y,
              left: contextMenuPos.x,
              zIndex: 1000
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => { setIsEditing(true); setContextMenuPos(null); }}>
              <span className="menu-icon">✏️</span>
              Rename
            </button>
            {onDuplicatePage && (
              <button onClick={handleDuplicate}>
                <span className="menu-icon">📋</span>
                Duplicate
              </button>
            )}
            <button onClick={handleCopyLink}>
              <span className="menu-icon">🔗</span>
              Copy link
            </button>
            <div className="menu-divider"></div>
            {onToggleFavorite && (
              <button onClick={() => { onToggleFavorite(page.id); setContextMenuPos(null); }}>
                <span className="menu-icon">{page.isFavorite ? '⭐' : '☆'}</span>
                {page.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              </button>
            )}
            <div className="menu-divider"></div>
            <button onClick={() => { handleDelete(); setContextMenuPos(null); }} className="delete-btn">
              <span className="menu-icon">🗑️</span>
              Delete
            </button>
          </div>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="child-pages">
          {childPages.map(childPage => (
            <PageItemSimple
              key={childPage.id}
              page={childPage}
              allPages={allPages}
              isSelected={childPage.id === currentPageId}
              expandedPages={expandedPages}
              currentPageId={currentPageId}
              onSelectPage={onSelectPage}
              onDeletePage={onDeletePage}
              onRenamePage={onRenamePage}
              onToggleExpand={onToggleExpand}
              onToggleFavorite={onToggleFavorite}
              onCreateSubPage={onCreateSubPage}
              onDuplicatePage={onDuplicatePage}
              onReorderPages={onReorderPages}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PageItemSimple;
