import React, { useMemo } from 'react';
import { Page } from '../../types';
import './Backlinks.css';

interface BacklinksProps {
  currentPageId: string;
  allPages: Record<string, Page>;
  onSelectPage: (pageId: string) => void;
}

interface Backlink {
  pageId: string;
  pageTitle: string;
  pageIcon?: string;
  mentions: number; // Count of mentions in content
  hasPageBlock: boolean; // Has a page block reference
}

const Backlinks: React.FC<BacklinksProps> = ({ currentPageId, allPages, onSelectPage }) => {
  // Find all pages that link to the current page
  const backlinks = useMemo(() => {
    const links: Backlink[] = [];

    Object.entries(allPages).forEach(([pageId, page]) => {
      // Skip the current page itself
      if (pageId === currentPageId) return;

      let mentions = 0;
      let hasPageBlock = false;

      // Check all blocks for mentions and page block references
      page.blocks.forEach(block => {
        // Check for @[PageTitle](pageId) mentions in content
        const mentionPattern = new RegExp(`@\\[[^\\]]+\\]\\(${currentPageId}\\)`, 'g');
        const mentionMatches = block.content.match(mentionPattern);
        if (mentionMatches) {
          mentions += mentionMatches.length;
        }

        // Check for page block references
        if (block.type === 'page' && block.pageId === currentPageId) {
          hasPageBlock = true;
        }
      });

      // Check if this page is a child of the current page
      const isChild = page.parentId === currentPageId;

      // Add to backlinks if there are any references
      if (mentions > 0 || hasPageBlock || isChild) {
        links.push({
          pageId,
          pageTitle: page.title,
          pageIcon: page.icon,
          mentions,
          hasPageBlock
        });
      }
    });

    return links;
  }, [currentPageId, allPages]);

  if (backlinks.length === 0) {
    return null;
  }

  return (
    <div className="backlinks-container">
      <div className="backlinks-header">
        <span className="backlinks-icon">🔗</span>
        <h3 className="backlinks-title">
          Backlinks
          <span className="backlinks-count">{backlinks.length}</span>
        </h3>
      </div>
      <div className="backlinks-list">
        {backlinks.map(backlink => (
          <div
            key={backlink.pageId}
            className="backlink-item"
            onClick={() => onSelectPage(backlink.pageId)}
          >
            <div className="backlink-icon">
              {backlink.pageIcon || '📄'}
            </div>
            <div className="backlink-content">
              <div className="backlink-title">{backlink.pageTitle}</div>
              <div className="backlink-meta">
                {backlink.mentions > 0 && (
                  <span className="backlink-badge">
                    {backlink.mentions} mention{backlink.mentions > 1 ? 's' : ''}
                  </span>
                )}
                {backlink.hasPageBlock && (
                  <span className="backlink-badge">Page block</span>
                )}
              </div>
            </div>
            <div className="backlink-arrow">→</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Backlinks;
