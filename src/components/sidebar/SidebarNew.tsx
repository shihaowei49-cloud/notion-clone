import React, { useState } from 'react';
import { Page } from '../../types';
import PageItemSimple from './PageItemSimple';
import './SidebarNew.css';

interface SidebarProps {
  pages: Record<string, Page>;
  currentPageId: string | null;
  recentPageIds: string[];
  onSelectPage: (pageId: string) => void;
  onCreatePage: () => void;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, newTitle: string) => void;
  onToggleFavorite: (pageId: string) => void;
  onRestorePage: (pageId: string) => void;
  onPermanentDelete: (pageId: string) => void;
  onCreateSubPage: (parentPageId: string) => string;
  onDuplicatePage: (pageId: string) => string;
  onReorderPages: (draggedPageId: string, targetPageId: string, position: 'before' | 'after' | 'inside') => void;
  expandedPages: Set<string>;
  onToggleExpand: (pageId: string) => void;
}

const SidebarNew: React.FC<SidebarProps> = ({
  pages,
  currentPageId,
  recentPageIds,
  onSelectPage,
  onCreatePage,
  onDeletePage,
  onRenamePage,
  onToggleFavorite,
  onRestorePage,
  onPermanentDelete,
  onCreateSubPage,
  onDuplicatePage,
  onReorderPages,
  expandedPages,
  onToggleExpand
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<'all' | 'favorites' | 'private' | 'trash'>('all');
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  // Get different page categories
  const favoritePages = Object.values(pages).filter(p => p.isFavorite && !p.isDeleted);
  const deletedPages = Object.values(pages).filter(p => p.isDeleted);
  const privatePages = Object.values(pages).filter(p => !p.isDeleted && !p.parentId);
  const recentPages = recentPageIds
    .map(id => pages[id])
    .filter(p => p && !p.isDeleted)
    .slice(0, 5);

  // Search functionality
  const searchPages = (query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return Object.values(pages).filter(p =>
      !p.isDeleted &&
      (p.title.toLowerCase().includes(lowerQuery) ||
       p.blocks.some(b => b.content.toLowerCase().includes(lowerQuery)))
    );
  };

  const searchResults = searchQuery ? searchPages(searchQuery) : [];

  // Close workspace menu when clicking outside
  React.useEffect(() => {
    if (showWorkspaceMenu) {
      const handleClickOutside = () => setShowWorkspaceMenu(false);
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showWorkspaceMenu]);

  if (collapsed) {
    return (
      <div className="sidebar-new collapsed">
        <button className="sidebar-expand-btn" onClick={() => setCollapsed(false)}>
          <span className="icon">→</span>
        </button>
      </div>
    );
  }

  return (
    <div className="sidebar-new">
      {/* Header */}
      <div className="sidebar-header">
        <div
          className="workspace-info"
          onClick={(e) => {
            e.stopPropagation();
            setShowWorkspaceMenu(!showWorkspaceMenu);
          }}
        >
          <div className="workspace-icon">📝</div>
          <div className="workspace-details">
            <div className="workspace-name">My Notion</div>
            <div className="workspace-subtitle">Personal</div>
          </div>
          <span className="workspace-dropdown-arrow">{showWorkspaceMenu ? '▲' : '▼'}</span>
        </div>
        <button className="sidebar-collapse-btn" onClick={() => setCollapsed(true)}>
          <span className="icon">←</span>
        </button>

        {/* Workspace Dropdown Menu */}
        {showWorkspaceMenu && (
          <div className="workspace-menu">
            <div className="workspace-menu-section">
              <div className="workspace-menu-item">
                <span className="menu-icon">⚙️</span>
                <span className="menu-label">Settings & Members</span>
              </div>
              <div className="workspace-menu-item">
                <span className="menu-icon">📥</span>
                <span className="menu-label">Import</span>
              </div>
              <div className="workspace-menu-item">
                <span className="menu-icon">📊</span>
                <span className="menu-label">Templates</span>
              </div>
            </div>
            <div className="workspace-menu-divider"></div>
            <div className="workspace-menu-section">
              <div className="workspace-menu-item">
                <span className="menu-icon">➕</span>
                <span className="menu-label">Add another workspace</span>
              </div>
              <div className="workspace-menu-item">
                <span className="menu-icon">👤</span>
                <span className="menu-label">Account settings</span>
              </div>
              <div className="workspace-menu-item">
                <span className="menu-icon">🚪</span>
                <span className="menu-label">Log out</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search Box */}
      <div className="sidebar-search">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        {searchQuery && (
          <button
            className="search-clear"
            onClick={() => setSearchQuery('')}
          >
            ×
          </button>
        )}
      </div>

      {/* Search Results */}
      {searchQuery && (
        <div className="search-results">
          <div className="section-header">搜索结果</div>
          {searchResults.length === 0 ? (
            <div className="empty-state">未找到结果</div>
          ) : (
            <div className="search-list">
              {searchResults.map(page => (
                <div
                  key={page.id}
                  className={`search-item ${page.id === currentPageId ? 'active' : ''}`}
                  onClick={() => {
                    onSelectPage(page.id);
                    setSearchQuery('');
                  }}
                >
                  <span className="page-icon">{page.icon || '📄'}</span>
                  <span className="page-title">{page.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      {!searchQuery && (
        <>
          <div className="quick-actions">
            <button className="quick-action-btn" onClick={onCreatePage}>
              <span className="action-icon">+</span>
              <span className="action-label">New Page</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={() => setActiveSection('all')}
            >
              <span className="action-icon">📄</span>
              <span className="action-label">All Pages</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={() => setActiveSection('favorites')}
            >
              <span className="action-icon">⭐</span>
              <span className="action-label">Favorites</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={() => setActiveSection('trash')}
            >
              <span className="action-icon">🗑️</span>
              <span className="action-label">Trash</span>
            </button>
          </div>

          <div className="sidebar-divider"></div>

          {/* Recently Viewed Section */}
          {activeSection === 'all' && recentPages.length > 0 && (
            <div className="sidebar-section">
              <div className="section-header">
                <span className="section-icon">🕒</span>
                <span className="section-title">Recently Viewed</span>
              </div>
              <div className="recent-list">
                {recentPages.map(page => (
                  <div
                    key={page.id}
                    className={`recent-item ${page.id === currentPageId ? 'active' : ''}`}
                    onClick={() => onSelectPage(page.id)}
                  >
                    <span className="page-icon">{page.icon || '📄'}</span>
                    <span className="page-title">{page.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Favorites Section */}
          {activeSection === 'favorites' ? (
            <div className="sidebar-section">
              <div className="section-header">
                <span className="section-icon">⭐</span>
                <span className="section-title">Favorites</span>
                <span className="section-count">{favoritePages.length}</span>
              </div>
              {favoritePages.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">⭐</div>
                  <div className="empty-text">No favorites yet</div>
                  <div className="empty-hint">Star pages to add them here</div>
                </div>
              ) : (
                <div className="pages-list">
                  {favoritePages.map(page => (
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
                      onToggleFavorite={onToggleFavorite}
                      onCreateSubPage={onCreateSubPage}
                      onDuplicatePage={onDuplicatePage}
                      onReorderPages={onReorderPages}
                      showFavorite
                    />
                  ))}
                </div>
              )}
            </div>
          ) : activeSection === 'trash' ? (
            /* Trash Section */
            <div className="sidebar-section">
              <div className="section-header">
                <span className="section-icon">🗑️</span>
                <span className="section-title">Trash</span>
                <span className="section-count">{deletedPages.length}</span>
              </div>
              {deletedPages.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🗑️</div>
                  <div className="empty-text">Trash is empty</div>
                </div>
              ) : (
                <div className="trash-list">
                  {deletedPages.map(page => (
                    <div key={page.id} className="trash-item">
                      <div className="trash-item-info">
                        <span className="page-icon">{page.icon || '📄'}</span>
                        <span className="page-title">{page.title}</span>
                      </div>
                      <div className="trash-item-actions">
                        <button
                          className="trash-action-btn restore"
                          onClick={() => onRestorePage(page.id)}
                          title="Restore"
                        >
                          ↺
                        </button>
                        <button
                          className="trash-action-btn delete"
                          onClick={() => onPermanentDelete(page.id)}
                          title="Delete permanently"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* All Pages Section */
            <>
              <div className="sidebar-section">
                <div className="section-header">
                  <span className="section-icon">📁</span>
                  <span className="section-title">Private</span>
                  <span className="section-count">{privatePages.length}</span>
                </div>
                <div className="pages-list">
                  {privatePages
                    .sort((a, b) => a.order - b.order)
                    .map(page => (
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
                        onToggleFavorite={onToggleFavorite}
                        onCreateSubPage={onCreateSubPage}
                        onDuplicatePage={onDuplicatePage}
                        onReorderPages={onReorderPages}
                        showFavorite
                      />
                    ))}
                </div>
              </div>
            </>
          )}

          {/* Bottom Actions */}
          <div className="sidebar-footer">
            <button className="footer-btn">
              <span className="footer-icon">📥</span>
              <span className="footer-label">Import</span>
            </button>
            <button className="footer-btn">
              <span className="footer-icon">📋</span>
              <span className="footer-label">Templates</span>
            </button>
            <button
              className="footer-btn"
              onClick={() => setActiveSection('trash')}
            >
              <span className="footer-icon">🗑️</span>
              <span className="footer-label">Trash</span>
              {deletedPages.length > 0 && (
                <span className="footer-badge">{deletedPages.length}</span>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SidebarNew;
