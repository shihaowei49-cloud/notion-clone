import React, { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';

// Import common languages
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-markdown';

interface CodeBlockProps {
  content: string;
  language?: string;
  onUpdate: (content: string) => void;
  onLanguageChange: (language: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'jsx', label: 'JSX' },
  { value: 'tsx', label: 'TSX' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash' },
  { value: 'sql', label: 'SQL' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'plaintext', label: 'Plain Text' }
];

const CodeBlock: React.FC<CodeBlockProps> = ({
  content,
  language = 'plaintext',
  onUpdate,
  onLanguageChange,
  onKeyDown
}) => {
  const codeRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  useEffect(() => {
    if (codeRef.current && language !== 'plaintext') {
      try {
        Prism.highlightElement(codeRef.current);
      } catch (error) {
        console.error('Prism highlighting error:', error);
      }
    }
  }, [content, language]);

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    onUpdate(e.currentTarget.value);
  };

  return (
    <div className="code-block-container">
      <div className="code-block-header">
        <div className="language-selector" onClick={() => setShowLanguageMenu(!showLanguageMenu)}>
          {LANGUAGES.find(l => l.value === language)?.label || 'Plain Text'}
          <span className="language-selector-arrow">▼</span>
        </div>
        {showLanguageMenu && (
          <div className="language-menu">
            {LANGUAGES.map(lang => (
              <div
                key={lang.value}
                className={`language-menu-item ${language === lang.value ? 'selected' : ''}`}
                onClick={() => {
                  onLanguageChange(lang.value);
                  setShowLanguageMenu(false);
                }}
              >
                {lang.label}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="code-block-content">
        <textarea
          ref={textareaRef}
          value={content}
          onInput={handleInput}
          onKeyDown={onKeyDown}
          className="code-block-textarea"
          placeholder="Type or paste code..."
          spellCheck={false}
        />
        <pre className="code-block-highlight">
          <code ref={codeRef} className={`language-${language}`}>
            {content || ' '}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
