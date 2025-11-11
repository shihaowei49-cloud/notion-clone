import React, { useEffect } from 'react';
import './KeyboardShortcutsHelp.css';

interface KeyboardShortcutsHelpProps {
  onClose: () => void;
}

interface Shortcut {
  category: string;
  shortcuts: {
    keys: string;
    description: string;
  }[];
}

const shortcuts: Shortcut[] = [
  {
    category: '基本编辑',
    shortcuts: [
      { keys: '/', description: '打开命令菜单' },
      { keys: '@', description: '提及页面' },
      { keys: 'Enter', description: '创建新块' },
      { keys: 'Backspace', description: '删除空块' },
    ]
  },
  {
    category: '文本格式',
    shortcuts: [
      { keys: 'Cmd + B', description: '加粗' },
      { keys: 'Cmd + I', description: '斜体' },
      { keys: 'Cmd + U', description: '下划线' },
      { keys: 'Cmd + Shift + S', description: '删除线' },
      { keys: 'Cmd + E', description: '行内代码' },
    ]
  },
  {
    category: '块操作',
    shortcuts: [
      { keys: 'Tab', description: '增加缩进' },
      { keys: 'Shift + Tab', description: '减少缩进' },
      { keys: 'Cmd + ↑', description: '向上移动块' },
      { keys: 'Cmd + ↓', description: '向下移动块' },
    ]
  },
  {
    category: '历史记录',
    shortcuts: [
      { keys: 'Cmd + Z', description: '撤销' },
      { keys: 'Cmd + Shift + Z', description: '重做' },
    ]
  },
  {
    category: '其他',
    shortcuts: [
      { keys: '?', description: '显示/隐藏快捷键帮助' },
      { keys: 'Esc', description: '关闭弹窗' },
    ]
  },
];

const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="shortcuts-help-backdrop" onClick={handleBackdropClick}>
      <div className="shortcuts-help-panel">
        <div className="shortcuts-help-header">
          <h2>键盘快捷键</h2>
          <button className="shortcuts-help-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="shortcuts-help-content">
          {shortcuts.map((category, idx) => (
            <div key={idx} className="shortcuts-category">
              <h3 className="shortcuts-category-title">{category.category}</h3>
              <div className="shortcuts-list">
                {category.shortcuts.map((shortcut, sidx) => (
                  <div key={sidx} className="shortcut-item">
                    <div className="shortcut-keys">
                      {shortcut.keys.split(' + ').map((key, kidx, arr) => (
                        <React.Fragment key={kidx}>
                          <kbd className="shortcut-key">{key}</kbd>
                          {kidx < arr.length - 1 && <span className="shortcut-plus">+</span>}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className="shortcut-description">{shortcut.description}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="shortcuts-help-footer">
          <p>按 <kbd>?</kbd> 可以随时打开此帮助面板</p>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsHelp;
