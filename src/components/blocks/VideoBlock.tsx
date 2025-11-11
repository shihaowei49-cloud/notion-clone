import React, { useState, useMemo } from 'react';
import { VideoData } from '../../types';
import './VideoBlock.css';

interface VideoBlockProps {
  data?: VideoData;
  onUpdate: (data: VideoData) => void;
}

const VideoBlock: React.FC<VideoBlockProps> = ({ data, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!data?.url);
  const [url, setUrl] = useState(data?.url || '');

  // Extract video provider and generate embed URL
  const videoInfo = useMemo(() => {
    if (!data?.url) return null;

    const videoUrl = data.url;

    // YouTube
    const youtubeMatch = videoUrl.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
    if (youtubeMatch) {
      return {
        provider: 'youtube' as const,
        embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}`
      };
    }

    // Vimeo
    const vimeoMatch = videoUrl.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return {
        provider: 'vimeo' as const,
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`
      };
    }

    return {
      provider: 'other' as const,
      embedUrl: videoUrl
    };
  }, [data?.url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    onUpdate({
      url,
      provider: 'other'
    });

    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="video-block-editor">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube or Vimeo link..."
          className="video-input"
          autoFocus
        />
        <div className="video-actions">
          <button type="submit" className="video-btn video-btn-primary">
            Embed Video
          </button>
          {data?.url && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="video-btn video-btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    );
  }

  if (!videoInfo) return null;

  return (
    <div className="video-block" onDoubleClick={() => setIsEditing(true)}>
      <div className="video-container">
        <iframe
          src={videoInfo.embedUrl}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="video-iframe"
          title="Embedded video"
        />
      </div>
      <div className="video-caption">
        {videoInfo.provider === 'youtube' && '📺 YouTube'}
        {videoInfo.provider === 'vimeo' && '🎬 Vimeo'}
        {videoInfo.provider === 'other' && '▶️ Video'}
      </div>
    </div>
  );
};

export default VideoBlock;
