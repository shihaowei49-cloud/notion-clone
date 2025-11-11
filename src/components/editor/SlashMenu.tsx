import React, { useState, useEffect } from 'react';
import { BlockType } from '../../types';
import { searchCommands } from '../../utils/blockCommands';
import './SlashMenu.css';

interface SlashMenuProps {
  query: string;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

const SlashMenu: React.FC<SlashMenuProps> = ({ query, onSelect, onClose }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const commands = searchCommands(query);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % commands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + commands.length) % commands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (commands[selectedIndex]) {
          onSelect(commands[selectedIndex].type);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, commands, onSelect, onClose]);

  if (commands.length === 0) {
    return null;
  }

  return (
    <div className="slash-menu">
      <div className="slash-menu-header">BASIC BLOCKS</div>
      {commands.map((cmd, index) => (
        <div
          key={cmd.type}
          className={`slash-menu-item ${index === selectedIndex ? 'selected' : ''}`}
          onClick={() => onSelect(cmd.type)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <span className="slash-menu-icon">{cmd.icon}</span>
          <div className="slash-menu-content">
            <div className="slash-menu-label">{cmd.label}</div>
            <div className="slash-menu-keywords">
              {cmd.keywords.join(', ')}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SlashMenu;
