import React, { useRef, useState } from 'react';
import { ImageData } from '../../types';
import './ImageBlock.css';

interface ImageBlockProps {
  imageData?: ImageData;
  onUpdate: (imageData: ImageData) => void;
}

const ImageBlock: React.FC<ImageBlockProps> = ({ imageData, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showControls, setShowControls] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      onUpdate({
        src,
        alt: file.name,
        width: 100, // Default to 100% width
        alignment: 'center'
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAlignmentChange = (alignment: 'left' | 'center' | 'right') => {
    if (imageData) {
      onUpdate({
        ...imageData,
        alignment
      });
    }
  };

  const handleWidthChange = (width: number) => {
    if (imageData) {
      onUpdate({
        ...imageData,
        width: Math.max(20, Math.min(100, width)) // Clamp between 20% and 100%
      });
    }
  };

  if (!imageData || !imageData.src) {
    return (
      <div className="image-block-placeholder">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
        <button
          className="upload-image-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="upload-icon">📷</span>
          <span>Upload an image</span>
        </button>
      </div>
    );
  }

  const alignment = imageData.alignment || 'center';
  const width = imageData.width || 100;

  return (
    <div
      className={`image-block image-align-${alignment}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <div className="image-container" style={{ width: `${width}%` }}>
        <img
          src={imageData.src}
          alt={imageData.alt || 'Uploaded image'}
          className="block-image"
        />

        {showControls && (
          <div className="image-controls">
            <div className="image-toolbar">
              <div className="alignment-buttons">
                <button
                  className={`align-btn ${alignment === 'left' ? 'active' : ''}`}
                  onClick={() => handleAlignmentChange('left')}
                  title="Align left"
                >
                  ⬅
                </button>
                <button
                  className={`align-btn ${alignment === 'center' ? 'active' : ''}`}
                  onClick={() => handleAlignmentChange('center')}
                  title="Align center"
                >
                  ↔
                </button>
                <button
                  className={`align-btn ${alignment === 'right' ? 'active' : ''}`}
                  onClick={() => handleAlignmentChange('right')}
                  title="Align right"
                >
                  ➡
                </button>
              </div>

              <div className="width-control">
                <button
                  className="width-btn"
                  onClick={() => handleWidthChange(width - 10)}
                  title="Decrease width"
                >
                  −
                </button>
                <span className="width-display">{width}%</span>
                <button
                  className="width-btn"
                  onClick={() => handleWidthChange(width + 10)}
                  title="Increase width"
                >
                  +
                </button>
              </div>

              <button
                className="replace-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Replace image"
              >
                🔄
              </button>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
};

export default ImageBlock;
