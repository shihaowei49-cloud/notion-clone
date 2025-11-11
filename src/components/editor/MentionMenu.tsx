import React, { useState, useEffect, useRef } from 'react';
import { Page } from '../../types';
import './MentionMenu.css';

interface MentionMenuProps {
  query: string;
  allPages: Record<string, Page>;
  currentPageId: string;
  onSelect: (pageId: string, pageTitle: string) => void;
  onClose: () => void;
  position?: { top: number; left: number };
}

const MentionMenu: React.FC<MentionMenuProps> = ({
  query,
  allPages,
  currentPageId,
  onSelect,
  onClose,
  position
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Filter pages based on query
  const filteredPages = Object.values(allPages)
    .filter(page => page.id !== currentPageId) // Exclude current page
    .filter(page =>
      page.title.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 10); // Limit to 10 results

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < filteredPages.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredPages[selectedIndex]) {
          onSelect(
            filteredPages[selectedIndex].id,
            filteredPages[selectedIndex].title
          );
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, filteredPages, onSelect, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    const selectedElement = menuRef.current?.children[selectedIndex] as HTMLElement;
    if (selectedElement) {
      selectedElement.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [selectedIndex]);

  if (filteredPages.length === 0) {
    return (
      <div className="mention-menu" style={position}>
        <div className="mention-empty">
          No pages found
        </div>
      </div>
    );
  }

  return (
    <div className="mention-menu" style={position} ref={menuRef}>
      {filteredPages.map((page, index) => (
        <div
          key={page.id}
          className={`mention-item ${index === selectedIndex ? 'selected' : ''}`}
          onClick={() => onSelect(page.id, page.title)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <span className="mention-icon">{page.icon || '📄'}</span>
          <span className="mention-title">{page.title}</span>
        </div>
      ))}
    </div>
  );
};

export default MentionMenu;
