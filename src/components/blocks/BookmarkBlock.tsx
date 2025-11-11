import React, { useState } from 'react';
import { BookmarkData } from '../../types';
import './BookmarkBlock.css';

interface BookmarkBlockProps {
  data?: BookmarkData;
  onUpdate: (data: BookmarkData) => void;
}

const BookmarkBlock: React.FC<BookmarkBlockProps> = ({ data, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!data?.url);
  const [url, setUrl] = useState(data?.url || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    // Extract domain for title
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.replace('www.', '');

      onUpdate({
        url,
        title: data?.title || domain,
        description: data?.description || '',
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
        image: data?.image
      });

      setIsEditing(false);
    } catch {
      alert('Please enter a valid URL');
    }
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="bookmark-block-editor">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a link to create a bookmark..."
          className="bookmark-input"
          autoFocus
        />
        <div className="bookmark-actions">
          <button type="submit" className="bookmark-btn bookmark-btn-primary">
            Save
          </button>
          {data?.url && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bookmark-btn bookmark-btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    );
  }

  if (!data) return null;

  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="bookmark-block"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) {
          // Allow opening in new tab
          return;
        }
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        setIsEditing(true);
      }}
    >
      <div className="bookmark-content">
        <div className="bookmark-text">
          {data.favicon && (
            <img src={data.favicon} alt="" className="bookmark-favicon" />
          )}
          <div className="bookmark-info">
            <div className="bookmark-title">{data.title || 'Untitled'}</div>
            {data.description && (
              <div className="bookmark-description">{data.description}</div>
            )}
            <div className="bookmark-url">{data.url}</div>
          </div>
        </div>
        {data.image && (
          <div className="bookmark-image-container">
            <img src={data.image} alt="" className="bookmark-image" />
          </div>
        )}
      </div>
    </a>
  );
};

export default BookmarkBlock;
