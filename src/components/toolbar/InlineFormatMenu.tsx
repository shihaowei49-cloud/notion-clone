import React, { useEffect, useRef, useState } from 'react';
import './InlineFormatMenu.css';

interface InlineFormatMenuProps {
  onFormat: (command: string, value?: string) => void;
}

const InlineFormatMenu: React.FC<InlineFormatMenuProps> = ({ onFormat }) => {
  const [show, setShow] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [showColorPicker, setShowColorPicker] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        setShow(false);
        setShowColorPicker(false);
        return;
      }

      const selectedText = selection.toString().trim();
      if (!selectedText) {
        setShow(false);
        return;
      }

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      setPosition({
        top: rect.top + window.scrollY - 50,
        left: rect.left + window.scrollX + rect.width / 2
      });
      setShow(true);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  const handleFormat = (command: string, value?: string) => {
    onFormat(command, value);
    // Keep selection after formatting
    setTimeout(() => {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setPosition({
          top: rect.top + window.scrollY - 50,
          left: rect.left + window.scrollX + rect.width / 2
        });
      }
    }, 0);
  };

  const colors = [
    { name: 'Default', value: '#37352F' },
    { name: 'Gray', value: '#9B9A97' },
    { name: 'Brown', value: '#64473A' },
    { name: 'Orange', value: '#D9730D' },
    { name: 'Yellow', value: '#DFAB01' },
    { name: 'Green', value: '#0F7B6C' },
    { name: 'Blue', value: '#0B6E99' },
    { name: 'Purple', value: '#6940A5' },
    { name: 'Pink', value: '#AD1A72' },
    { name: 'Red', value: '#E03E3E' }
  ];

  const backgroundColors = [
    { name: 'Default', value: 'transparent' },
    { name: 'Gray', value: 'rgba(241, 241, 239, 0.6)' },
    { name: 'Brown', value: 'rgba(244, 238, 238, 0.6)' },
    { name: 'Orange', value: 'rgba(251, 236, 221, 0.6)' },
    { name: 'Yellow', value: 'rgba(251, 243, 219, 0.6)' },
    { name: 'Green', value: 'rgba(237, 243, 236, 0.6)' },
    { name: 'Blue', value: 'rgba(231, 243, 248, 0.6)' },
    { name: 'Purple', value: 'rgba(244, 240, 247, 0.6)' },
    { name: 'Pink', value: 'rgba(249, 238, 243, 0.6)' },
    { name: 'Red', value: 'rgba(253, 235, 236, 0.6)' }
  ];

  if (!show) return null;

  return (
    <div
      ref={menuRef}
      className="inline-format-menu"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`
      }}
    >
      <div className="format-buttons">
        <button
          className="format-btn"
          onClick={() => handleFormat('bold')}
          title="Bold (Cmd+B)"
        >
          <strong>B</strong>
        </button>
        <button
          className="format-btn"
          onClick={() => handleFormat('italic')}
          title="Italic (Cmd+I)"
        >
          <em>I</em>
        </button>
        <button
          className="format-btn"
          onClick={() => handleFormat('underline')}
          title="Underline (Cmd+U)"
        >
          <u>U</u>
        </button>
        <button
          className="format-btn"
          onClick={() => handleFormat('strikeThrough')}
          title="Strikethrough"
        >
          <s>S</s>
        </button>
        <button
          className="format-btn"
          onClick={() => handleFormat('code')}
          title="Code"
        >
          &lt;/&gt;
        </button>
        <div className="divider"></div>
        <button
          className="format-btn"
          onClick={() => setShowColorPicker(!showColorPicker)}
          title="Text Color"
        >
          A
        </button>
        <button
          className="format-btn"
          onClick={() => handleFormat('createLink', prompt('Enter URL:') || undefined)}
          title="Link"
        >
          🔗
        </button>
      </div>

      {showColorPicker && (
        <div className="color-picker">
          <div className="color-section">
            <div className="color-section-title">Text Color</div>
            <div className="color-grid">
              {colors.map(color => (
                <button
                  key={color.name}
                  className="color-option"
                  style={{ color: color.value }}
                  onClick={() => {
                    handleFormat('foreColor', color.value);
                    setShowColorPicker(false);
                  }}
                  title={color.name}
                >
                  A
                </button>
              ))}
            </div>
          </div>
          <div className="color-section">
            <div className="color-section-title">Background</div>
            <div className="color-grid">
              {backgroundColors.map(color => (
                <button
                  key={color.name}
                  className="color-option bg-option"
                  style={{ backgroundColor: color.value }}
                  onClick={() => {
                    handleFormat('backColor', color.value);
                    setShowColorPicker(false);
                  }}
                  title={color.name}
                >
                  A
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InlineFormatMenu;
