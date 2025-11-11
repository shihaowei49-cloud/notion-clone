import { AppState, Page } from '../types';

const STORAGE_KEY = 'notion-clone-data';

export const saveToLocalStorage = (state: AppState): void => {
  try {
    const stateToSave = {
      ...state,
      expandedPages: Array.from(state.expandedPages),
      recentPageIds: state.recentPageIds || []
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = (): AppState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    return {
      ...parsed,
      expandedPages: new Set(parsed.expandedPages || []),
      recentPageIds: parsed.recentPageIds || []
    };
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return null;
  }
};

export const createDefaultPage = (): Page => {
  const now = Date.now();
  return {
    id: generateId(),
    title: '欢迎使用 Notion Clone 📝',
    icon: '👋',
    blocks: [
      {
        id: generateId(),
        type: 'h1',
        content: '功能介绍'
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: '这是一个功能完整的 Notion 克隆项目，包含以下特性：'
      },
      {
        id: generateId(),
        type: 'h2',
        content: '📄 基础功能'
      },
      {
        id: generateId(),
        type: 'bulleted-list',
        content: '输入 / 可以打开命令菜单，选择不同的块类型'
      },
      {
        id: generateId(),
        type: 'bulleted-list',
        content: '支持标题（H1/H2/H3）、列表、待办事项、代码块等'
      },
      {
        id: generateId(),
        type: 'bulleted-list',
        content: '使用 Tab/Shift+Tab 可以调整缩进'
      },
      {
        id: generateId(),
        type: 'h2',
        content: '🗂️ 数据库功能'
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: '输入 /table 创建数据库表格，支持：'
      },
      {
        id: generateId(),
        type: 'numbered-list',
        content: '多种列类型：文本、数字、日期、URL、单选、多选、复选框'
      },
      {
        id: generateId(),
        type: 'numbered-list',
        content: '过滤和排序功能'
      },
      {
        id: generateId(),
        type: 'numbered-list',
        content: '动态切换列类型'
      },
      {
        id: generateId(),
        type: 'h2',
        content: '🔗 页面关系'
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: '输入 @ 可以引用其他页面，系统会自动追踪双向链接'
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: '输入 /page 可以创建子页面块'
      },
      {
        id: generateId(),
        type: 'callout',
        content: '试试创建一个新页面，然后在这里 @提及它，你会在页面底部看到反向链接！',
        calloutStyle: 'info',
        calloutIcon: '💡'
      },
      {
        id: generateId(),
        type: 'h2',
        content: '⌨️ 快捷键'
      },
      {
        id: generateId(),
        type: 'todo',
        content: 'Cmd/Ctrl + Z：撤销',
        checked: false
      },
      {
        id: generateId(),
        type: 'todo',
        content: 'Cmd/Ctrl + Shift + Z：重做',
        checked: false
      },
      {
        id: generateId(),
        type: 'todo',
        content: '?：打开快捷键帮助',
        checked: false
      },
      {
        id: generateId(),
        type: 'divider',
        content: ''
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: '开始编辑这个页面，或者点击左侧 "+ New Page" 创建新页面吧！'
      }
    ],
    order: 0,
    createdAt: now,
    updatedAt: now
  };
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
