import React, { useState } from 'react';
import { Page } from '../../types';
import PageItemSimple from './PageItemSimple';
import './Sidebar.css';

interface SidebarProps {
  pages: Record<string, Page>;
  currentPageId: string | null;
  onSelectPage: (pageId: string) => void;
  onCreatePage: () => void;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, newTitle: string) => void;
  expandedPages: Set<string>;
  onToggleExpand: (pageId: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  pages,
  currentPageId,
  onSelectPage,
  onCreatePage,
  onDeletePage,
  onRenamePage,
  expandedPages,
  onToggleExpand
}) => {
  const [collapsed, setCollapsed] = useState(false);

  // Get root pages (pages without parent) and sort by order
  const rootPages = Object.values(pages)
    .filter(page => !page.parentId)
    .sort((a, b) => a.order - b.order);

  if (collapsed) {
    return (
      <div className="sidebar collapsed">
        <button className="expand-btn" onClick={() => setCollapsed(false)}>
          →
        </button>
      </div>
    );
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Notion Clone</h2>
        <button className="collapse-btn" onClick={() => setCollapsed(true)}>
          ←
        </button>
      </div>

      <div className="sidebar-content">
        <button className="new-page-btn" onClick={onCreatePage}>
          <span className="btn-icon">+</span>
          New Page
        </button>

        <div className="pages-list">
          <div className="pages-header">PAGES</div>
          {rootPages.map(page => (
            <PageItemSimple
              key={page.id}
              page={page}
              allPages={pages}
              isSelected={page.id === currentPageId}
              expandedPages={expandedPages}
              currentPageId={currentPageId}
              onSelectPage={onSelectPage}
              onDeletePage={onDeletePage}
              onRenamePage={onRenamePage}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
