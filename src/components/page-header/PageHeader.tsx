import React, { useState } from 'react';
import { Page, PageCover } from '../../types';
import EmojiPicker from './EmojiPicker';
import CoverPicker from './CoverPicker';
import './PageHeader.css';

interface PageHeaderProps {
  page: Page;
  onUpdateIcon: (icon: string) => void;
  onUpdateCover: (cover: PageCover | null) => void;
}

const PageHeader: React.FC<PageHeaderProps> = ({ page, onUpdateIcon, onUpdateCover }) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [coverPosition, setCoverPosition] = useState(page.cover?.position || 50);
  const [isDraggingCover, setIsDraggingCover] = useState(false);

  const handleCoverMouseDown = (e: React.MouseEvent) => {
    if (!page.cover || page.cover.type !== 'image') return;
    setIsDraggingCover(true);
    e.preventDefault();
  };

  const handleCoverMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingCover || !page.cover) return;

    const container = e.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const percentage = Math.max(0, Math.min(100, (y / rect.height) * 100));

    setCoverPosition(percentage);
  };

  const handleCoverMouseUp = () => {
    if (isDraggingCover && page.cover) {
      onUpdateCover({
        ...page.cover,
        position: coverPosition
      });
      setIsDraggingCover(false);
    }
  };

  const getCoverStyle = () => {
    if (!page.cover) return {};

    if (page.cover.type === 'color') {
      return { backgroundColor: page.cover.value };
    } else if (page.cover.type === 'gradient') {
      return { background: page.cover.value };
    } else if (page.cover.type === 'image') {
      return {
        backgroundImage: `url(${page.cover.value})`,
        backgroundSize: 'cover',
        backgroundPosition: `center ${page.cover.position || 50}%`
      };
    }
    return {};
  };

  return (
    <div className="page-header">
      {page.cover ? (
        <div
          className={`page-cover ${isDraggingCover ? 'dragging' : ''}`}
          style={getCoverStyle()}
          onMouseDown={handleCoverMouseDown}
          onMouseMove={handleCoverMouseMove}
          onMouseUp={handleCoverMouseUp}
          onMouseLeave={handleCoverMouseUp}
        >
          <div className="page-cover-actions">
            <button
              className="cover-action-btn"
              onClick={() => setShowCoverPicker(true)}
            >
              Change cover
            </button>
            {page.cover.type === 'image' && (
              <button
                className="cover-action-btn"
                onMouseDown={handleCoverMouseDown}
              >
                Reposition
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="page-cover-placeholder">
          <button
            className="add-cover-btn"
            onClick={() => setShowCoverPicker(true)}
          >
            Add cover
          </button>
          <button
            className="add-icon-btn"
            onClick={() => setShowEmojiPicker(true)}
          >
            Add icon
          </button>
        </div>
      )}

      {page.icon && (
        <div className="page-icon" onClick={() => setShowEmojiPicker(true)}>
          <span>{page.icon}</span>
        </div>
      )}

      {!page.icon && !page.cover && (
        <div className="page-icon-placeholder">
          <button
            className="add-icon-inline-btn"
            onClick={() => setShowEmojiPicker(true)}
          >
            😀 Add icon
          </button>
        </div>
      )}

      {showEmojiPicker && (
        <EmojiPicker
          onSelect={onUpdateIcon}
          onClose={() => setShowEmojiPicker(false)}
        />
      )}

      {showCoverPicker && (
        <CoverPicker
          onSelect={onUpdateCover}
          onClose={() => setShowCoverPicker(false)}
        />
      )}
    </div>
  );
};

export default PageHeader;
