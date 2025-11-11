import React, { useEffect, useState, useRef } from 'react';
import './FloatingToolbar.css';

interface FloatingToolbarProps {
  onFormat: (command: string, value?: string) => void;
}

interface ToolbarPosition {
  top: number;
  left: number;
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ onFormat }) => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<ToolbarPosition>({ top: 0, left: 0 });
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const colors = [
    '#000000', '#37352F', '#787774',
    '#EB5757', '#F2994A', '#F2C94C',
    '#27AE60', '#2D9CDB', '#9B51E0',
    '#E91E63', '#FF6B6B', '#4ECDC4'
  ];

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();

      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setVisible(false);
        return;
      }

      const range = selection.getRangeAt(0);
      const selectedText = selection.toString().trim();

      if (!selectedText || selectedText.length === 0) {
        setVisible(false);
        return;
      }

      // Check if selection is within a contentEditable element
      const container = range.commonAncestorContainer;
      const parentElement = container.nodeType === Node.TEXT_NODE
        ? container.parentElement
        : container as HTMLElement;

      const isInEditor = parentElement?.closest('[contenteditable="true"]');

      if (!isInEditor) {
        setVisible(false);
        return;
      }

      // Calculate toolbar position
      const rect = range.getBoundingClientRect();
      const toolbarWidth = 400;
      const toolbarHeight = 40;

      let top = rect.top + window.scrollY - toolbarHeight - 8;
      let left = rect.left + window.scrollX + (rect.width / 2) - (toolbarWidth / 2);

      // Ensure toolbar stays within viewport
      if (left < 10) left = 10;
      if (left + toolbarWidth > window.innerWidth - 10) {
        left = window.innerWidth - toolbarWidth - 10;
      }

      if (top < window.scrollY + 10) {
        top = rect.bottom + window.scrollY + 8;
      }

      setPosition({ top, left });
      setVisible(true);
      setShowColorPicker(false);
      setShowBgColorPicker(false);
    };

    const handleMouseUp = () => {
      setTimeout(handleSelectionChange, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('selectionchange', handleSelectionChange);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    onFormat(command, value);

    // Keep selection after formatting
    setTimeout(() => {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          // Selection is still valid, keep toolbar visible
        } else {
          setVisible(false);
        }
      }
    }, 50);
  };

  const handleLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      handleFormat('createLink', url);
    }
  };

  if (!visible) return null;

  return (
    <div
      ref={toolbarRef}
      className="floating-toolbar"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`
      }}
      onMouseDown={(e) => e.preventDefault()} // Prevent losing selection
    >
      <div className="toolbar-buttons">
        <button
          className="toolbar-btn"
          onClick={() => handleFormat('bold')}
          title="Bold (Ctrl+B)"
        >
          <strong>B</strong>
        </button>

        <button
          className="toolbar-btn"
          onClick={() => handleFormat('italic')}
          title="Italic (Ctrl+I)"
        >
          <em>I</em>
        </button>

        <button
          className="toolbar-btn"
          onClick={() => handleFormat('underline')}
          title="Underline (Ctrl+U)"
        >
          <u>U</u>
        </button>

        <button
          className="toolbar-btn"
          onClick={() => handleFormat('strikeThrough')}
          title="Strikethrough"
        >
          <s>S</s>
        </button>

        <div className="toolbar-divider"></div>

        <div className="toolbar-color-group">
          <button
            className="toolbar-btn"
            onClick={() => {
              setShowColorPicker(!showColorPicker);
              setShowBgColorPicker(false);
            }}
            title="Text Color"
          >
            A
          </button>
          {showColorPicker && (
            <div className="color-picker">
              {colors.map(color => (
                <div
                  key={color}
                  className="color-option"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    handleFormat('foreColor', color);
                    setShowColorPicker(false);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="toolbar-color-group">
          <button
            className="toolbar-btn"
            onClick={() => {
              setShowBgColorPicker(!showBgColorPicker);
              setShowColorPicker(false);
            }}
            title="Background Color"
          >
            <span style={{ background: 'linear-gradient(to bottom, transparent 50%, #F2C94C 50%)' }}>A</span>
          </button>
          {showBgColorPicker && (
            <div className="color-picker">
              {colors.map(color => (
                <div
                  key={color}
                  className="color-option"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    handleFormat('backColor', color);
                    setShowBgColorPicker(false);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="toolbar-divider"></div>

        <button
          className="toolbar-btn"
          onClick={handleLink}
          title="Create Link"
        >
          🔗
        </button>

        <button
          className="toolbar-btn"
          onClick={() => {
            handleFormat('removeFormat');
            setVisible(false);
          }}
          title="Clear Formatting"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default FloatingToolbar;
