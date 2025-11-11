import React, { useState, useRef, useEffect } from 'react';
import { Page } from '../../types';
import { exportPage } from '../../utils/export';
import './ExportMenu.css';

interface ExportMenuProps {
  page: Page;
  allPages: Record<string, Page>;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ page, allPages }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleExport = (format: 'markdown' | 'html' | 'json') => {
    exportPage(page, allPages, format);
    setIsOpen(false);
  };

  return (
    <div className="export-menu" ref={menuRef}>
      <button
        className="export-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
        title="Export page"
      >
        <span className="export-icon">⬇️</span>
        <span className="export-label">Export</span>
      </button>

      {isOpen && (
        <div className="export-menu-dropdown">
          <div className="export-menu-header">Export "{page.title}"</div>

          <button
            className="export-menu-item"
            onClick={() => handleExport('markdown')}
          >
            <span className="export-format-icon">📝</span>
            <div className="export-format-info">
              <div className="export-format-name">Markdown</div>
              <div className="export-format-desc">Plain text with formatting</div>
            </div>
          </button>

          <button
            className="export-menu-item"
            onClick={() => handleExport('html')}
          >
            <span className="export-format-icon">🌐</span>
            <div className="export-format-info">
              <div className="export-format-name">HTML</div>
              <div className="export-format-desc">Styled web page</div>
            </div>
          </button>

          <button
            className="export-menu-item"
            onClick={() => handleExport('json')}
          >
            <span className="export-format-icon">📦</span>
            <div className="export-format-info">
              <div className="export-format-name">JSON</div>
              <div className="export-format-desc">Raw data format</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default ExportMenu;
