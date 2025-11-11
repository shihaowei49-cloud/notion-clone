import React, { useState } from 'react';
import { Page } from '../../types';
import './PageItem.css';

interface PageItemProps {
  page: Page;
  isSelected: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: (newTitle: string) => void;
  onToggleExpand: () => void;
  childPages: Page[];
  allPages: Record<string, Page>;
  expandedPages: Set<string>;
  currentPageId: string | null;
  onSelectPage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, newTitle: string) => void;
  onToggleExpandChild: (pageId: string) => void;
  level?: number;
}

const PageItem: React.FC<PageItemProps> = ({
  page,
  isSelected,
  isExpanded,
  onSelect,
  onDelete,
  onRename,
  onToggleExpand,
  childPages,
  allPages,
  expandedPages,
  currentPageId,
  onSelectPage,
  onDeletePage,
  onRenamePage,
  onToggleExpandChild,
  level = 0
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(page.title);
  const [showMenu, setShowMenu] = useState(false);

  const hasChildren = childPages.length > 0;

  const handleRename = () => {
    if (editTitle.trim()) {
      onRename(editTitle);
    }
    setIsEditing(false);
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${page.title}"?`)) {
      onDelete();
      setShowMenu(false);
    }
  };

  const getChildPages = (parentId: string): Page[] => {
    return Object.values(allPages).filter(p => p.parentId === parentId);
  };

  return (
    <div className="page-item-wrapper">
      <div
        className={`page-item ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${12 + level * 16}px` }}
      >
        {hasChildren && (
          <button
            className="expand-icon"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        )}

        <div className="page-item-content" onClick={onSelect}>
          <span className="page-icon">📄</span>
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
          <button
            className="menu-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
          >
            ⋯
          </button>
          {showMenu && (
            <div className="page-menu">
              <button onClick={() => { setIsEditing(true); setShowMenu(false); }}>
                Rename
              </button>
              <button onClick={handleDelete} className="delete-btn">
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="child-pages">
          {childPages.map(childPage => (
            <PageItem
              key={childPage.id}
              page={childPage}
              isSelected={childPage.id === currentPageId}
              isExpanded={expandedPages.has(childPage.id)}
              onSelect={() => onSelectPage(childPage.id)}
              onDelete={() => onDeletePage(childPage.id)}
              onRename={(newTitle) => onRenamePage(childPage.id, newTitle)}
              onToggleExpand={() => onToggleExpandChild(childPage.id)}
              childPages={getChildPages(childPage.id)}
              allPages={allPages}
              expandedPages={expandedPages}
              currentPageId={currentPageId}
              onSelectPage={onSelectPage}
              onDeletePage={onDeletePage}
              onRenamePage={onRenamePage}
              onToggleExpandChild={onToggleExpandChild}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PageItem;
