import React, { useState, useRef } from 'react';
import { PageCover } from '../../types';
import './CoverPicker.css';

interface CoverPickerProps {
  onSelect: (cover: PageCover | null) => void;
  onClose: () => void;
}

const SOLID_COLORS = [
  '#E03E3E', '#D9730D', '#DFAB01', '#0F7B6C', '#0B6E99', '#6940A5',
  '#AD1A72', '#E16259', '#F2C94C', '#27AE60', '#2D9CDB', '#9B51E0'
];

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
];

const CoverPicker: React.FC<CoverPickerProps> = ({ onSelect, onClose }) => {
  const [activeTab, setActiveTab] = useState<'colors' | 'gradients' | 'upload'>('colors');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target?.result as string;
      onSelect({
        type: 'image',
        value: imageData,
        position: 50
      });
      onClose();
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="cover-picker-overlay" onClick={onClose}>
      <div className="cover-picker" onClick={(e) => e.stopPropagation()}>
        <div className="cover-picker-header">
          <h3>Choose a cover</h3>
          <button className="cover-picker-close" onClick={onClose}>✕</button>
        </div>

        <div className="cover-tabs">
          <button
            className={`cover-tab ${activeTab === 'colors' ? 'active' : ''}`}
            onClick={() => setActiveTab('colors')}
          >
            Colors
          </button>
          <button
            className={`cover-tab ${activeTab === 'gradients' ? 'active' : ''}`}
            onClick={() => setActiveTab('gradients')}
          >
            Gradients
          </button>
          <button
            className={`cover-tab ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            Upload
          </button>
        </div>

        <div className="cover-content">
          {activeTab === 'colors' && (
            <div className="cover-grid">
              {SOLID_COLORS.map((color, index) => (
                <button
                  key={index}
                  className="cover-option"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    onSelect({ type: 'color', value: color });
                    onClose();
                  }}
                />
              ))}
            </div>
          )}

          {activeTab === 'gradients' && (
            <div className="cover-grid">
              {GRADIENTS.map((gradient, index) => (
                <button
                  key={index}
                  className="cover-option"
                  style={{ background: gradient }}
                  onClick={() => {
                    onSelect({ type: 'gradient', value: gradient });
                    onClose();
                  }}
                />
              ))}
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="cover-upload">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <button
                className="upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-icon">📁</div>
                <div className="upload-text">
                  <div>Upload an image</div>
                  <div className="upload-hint">Recommended: 1500 x 600 pixels</div>
                </div>
              </button>
            </div>
          )}
        </div>

        <div className="cover-picker-footer">
          <button
            className="remove-cover-btn"
            onClick={() => {
              onSelect(null);
              onClose();
            }}
          >
            Remove Cover
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoverPicker;
