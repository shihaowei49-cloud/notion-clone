import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Page } from '../../types';
import './CommandPalette.css';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: string;
  action: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  pages: Record<string, Page>;
  onClose: () => void;
  onSelectPage: (pageId: string) => void;
  onCreatePage: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({
  pages,
  onClose,
  onSelectPage,
  onCreatePage
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Generate commands
  const commands = useMemo((): Command[] => {
    const cmds: Command[] = [
      {
        id: 'new-page',
        label: 'New Page',
        description: 'Create a new blank page',
        icon: '📄',
        action: () => {
          onCreatePage();
          onClose();
        },
        keywords: ['create', 'add', 'new']
      }
    ];

    // Add page navigation commands
    Object.values(pages)
      .filter(page => !page.isDeleted)
      .forEach(page => {
        cmds.push({
          id: `page-${page.id}`,
          label: page.title || 'Untitled',
          description: `Navigate to ${page.title || 'Untitled'}`,
          icon: page.icon || '📝',
          action: () => {
            onSelectPage(page.id);
            onClose();
          },
          keywords: ['go', 'open', 'navigate']
        });
      });

    return cmds;
  }, [pages, onCreatePage, onSelectPage, onClose]);

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) {
      return commands;
    }

    const lowerQuery = query.toLowerCase();
    return commands.filter(cmd => {
      const matchLabel = cmd.label.toLowerCase().includes(lowerQuery);
      const matchDescription = cmd.description?.toLowerCase().includes(lowerQuery);
      const matchKeywords = cmd.keywords?.some(kw => kw.toLowerCase().includes(lowerQuery));

      return matchLabel || matchDescription || matchKeywords;
    });
  }, [commands, query]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCommands, selectedIndex, onClose]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll selected item into view
  useEffect(() => {
    const selectedElement = listRef.current?.children[selectedIndex] as HTMLElement;
    if (selectedElement) {
      selectedElement.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [selectedIndex]);

  return (
    <div className="command-palette-overlay" onClick={onClose}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <div className="command-palette-header">
          <span className="command-palette-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="command-palette-input"
            placeholder="Search pages or type a command..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="command-palette-hint">ESC to close</span>
        </div>

        <div className="command-palette-list" ref={listRef}>
          {filteredCommands.length === 0 ? (
            <div className="command-palette-empty">
              No results found for "{query}"
            </div>
          ) : (
            filteredCommands.map((cmd, index) => (
              <div
                key={cmd.id}
                className={`command-palette-item ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => cmd.action()}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <span className="command-icon">{cmd.icon}</span>
                <div className="command-content">
                  <div className="command-label">{cmd.label}</div>
                  {cmd.description && (
                    <div className="command-description">{cmd.description}</div>
                  )}
                </div>
                {index === selectedIndex && (
                  <span className="command-enter-hint">⏎</span>
                )}
              </div>
            ))
          )}
        </div>

        <div className="command-palette-footer">
          <div className="command-palette-shortcuts">
            <span className="shortcut">↑↓ Navigate</span>
            <span className="shortcut">⏎ Select</span>
            <span className="shortcut">ESC Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
