import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AppState, Page } from './types';
import { loadFromLocalStorage, createDefaultPage } from './utils/storage';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePageHistory } from './hooks/usePageHistory';
import { useDebounce } from './hooks/useDebounce';
import SidebarNew from './components/sidebar/SidebarNew';
import Editor from './components/editor/Editor';
import KeyboardShortcutsHelp from './components/shortcuts/KeyboardShortcutsHelp';
import ErrorBoundary from './components/ErrorBoundary';
import CommandPalette from './components/command-palette/CommandPalette';
import './App.css';

function App() {
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'hidden'>('hidden');

  const [state, setState] = useState<AppState>(() => {
    // Load from localStorage or create default state
    const saved = loadFromLocalStorage();
    if (saved) {
      return saved;
    }

    const defaultPage = createDefaultPage();
    return {
      pages: { [defaultPage.id]: defaultPage },
      currentPageId: defaultPage.id,
      sidebarCollapsed: false,
      expandedPages: new Set<string>(),
      recentPageIds: [defaultPage.id]
    };
  });

  // Use optimized history hook
  const { addToHistory, undo, redo } = usePageHistory(state);

  // Debounced state for localStorage saving
  const debouncedState = useDebounce(state, 1000);

  // Auto-save with debounce
  useEffect(() => {
    setSaveStatus('saving');
    const timer = setTimeout(() => setSaveStatus('saved'), 300);
    const hideTimer = setTimeout(() => setSaveStatus('hidden'), 1800);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, [debouncedState]);

  // Use localStorage hook for auto-saving
  useLocalStorage(state, 1000);

  // Update state with history tracking
  const updateStateWithHistory = useCallback((newState: AppState | ((prev: AppState) => AppState)) => {
    setState(prev => {
      const next = typeof newState === 'function' ? newState(prev) : newState;
      addToHistory(next);
      return next;
    });
  }, [addToHistory]);

  // Undo function
  const handleUndo = useCallback(() => {
    const previousState = undo();
    if (previousState) {
      setState(previousState);
    }
  }, [undo]);

  // Redo function
  const handleRedo = useCallback(() => {
    const nextState = redo();
    if (nextState) {
      setState(nextState);
    }
  }, [redo]);

  // Keyboard shortcuts for undo/redo, command palette, and help
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Command Palette (Cmd/Ctrl+K)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
        return;
      }

      // Undo/Redo shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      // Toggle shortcuts help with '?'
      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        // Only trigger if not focused on an input element
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && !target.isContentEditable) {
          e.preventDefault();
          setShowShortcutsHelp(prev => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleCreatePage = useCallback(() => {
    const newPage = createDefaultPage();
    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [newPage.id]: newPage
      },
      currentPageId: newPage.id
    }));
  }, []);

  const handleCreateSubPage = useCallback((parentPageId: string): string => {
    const newPage = createDefaultPage();
    newPage.parentId = parentPageId;
    newPage.title = 'Untitled';

    // Update parent's children array
    const parentPage = state.pages[parentPageId];
    const updatedParent = {
      ...parentPage,
      children: [...(parentPage.children || []), newPage.id]
    };

    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [newPage.id]: newPage,
        [parentPageId]: updatedParent
      }
    }));

    return newPage.id;
  }, [state.pages]);

  const handleDuplicatePage = useCallback((pageId: string): string => {
    const originalPage = state.pages[pageId];
    if (!originalPage) return '';

    // Generate new IDs for the page and all blocks
    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newPageId = generateId();

    // Deep copy the page with new IDs
    const duplicatedPage: Page = {
      ...originalPage,
      id: newPageId,
      title: `${originalPage.title} (Copy)`,
      blocks: originalPage.blocks.map(block => ({
        ...block,
        id: generateId()
      })),
      children: undefined, // Don't copy children
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    // Find the max order among siblings
    const siblings = Object.values(state.pages).filter(
      p => p.parentId === originalPage.parentId && !p.isDeleted
    );
    const maxOrder = siblings.length > 0 ? Math.max(...siblings.map(p => p.order)) : -1;
    duplicatedPage.order = maxOrder + 1;

    // Update parent's children array if has parent
    const newPages = { ...state.pages, [newPageId]: duplicatedPage };
    if (originalPage.parentId) {
      const parent = newPages[originalPage.parentId];
      if (parent) {
        newPages[originalPage.parentId] = {
          ...parent,
          children: [...(parent.children || []), newPageId]
        };
      }
    }

    setState(prev => ({
      ...prev,
      pages: newPages,
      currentPageId: newPageId // Switch to the duplicated page
    }));

    return newPageId;
  }, [state.pages]);

  const handleDeletePage = useCallback((pageId: string) => {
    // Move to trash (soft delete)
    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageId]: {
          ...prev.pages[pageId],
          isDeleted: true,
          deletedAt: Date.now()
        }
      },
      currentPageId: pageId === prev.currentPageId
        ? Object.keys(prev.pages).find(id => id !== pageId && !prev.pages[id].isDeleted) || null
        : prev.currentPageId
    }));
  }, []);

  const handleToggleFavorite = useCallback((pageId: string) => {
    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageId]: {
          ...prev.pages[pageId],
          isFavorite: !prev.pages[pageId].isFavorite,
          updatedAt: Date.now()
        }
      }
    }));
  }, []);

  const handleRestorePage = useCallback((pageId: string) => {
    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageId]: {
          ...prev.pages[pageId],
          isDeleted: false,
          deletedAt: undefined,
          updatedAt: Date.now()
        }
      }
    }));
  }, []);

  const handlePermanentDelete = useCallback((pageId: string) => {
    if (window.confirm('Permanently delete this page? This cannot be undone.')) {
      const newPages = { ...state.pages };
      delete newPages[pageId];

      setState(prev => ({
        ...prev,
        pages: newPages,
        currentPageId: pageId === prev.currentPageId ? null : prev.currentPageId
      }));
    }
  }, [state.pages]);

  const handleRenamePage = useCallback((pageId: string, newTitle: string) => {
    setState(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageId]: {
          ...prev.pages[pageId],
          title: newTitle,
          updatedAt: Date.now()
        }
      }
    }));
  }, []);

  const handleUpdatePage = useCallback((page: Page) => {
    updateStateWithHistory(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [page.id]: page
      }
    }));
  }, [updateStateWithHistory]);

  const handleReorderPages = useCallback((draggedPageId: string, targetPageId: string, position: 'before' | 'after' | 'inside') => {
    setState(prev => {
      const draggedPage = prev.pages[draggedPageId];
      const targetPage = prev.pages[targetPageId];

      if (!draggedPage || !targetPage || draggedPageId === targetPageId) {
        return prev;
      }

      const newPages = { ...prev.pages };

      // Remove dragged page from old parent's children
      if (draggedPage.parentId) {
        const oldParent = newPages[draggedPage.parentId];
        if (oldParent && oldParent.children) {
          newPages[draggedPage.parentId] = {
            ...oldParent,
            children: oldParent.children.filter(id => id !== draggedPageId)
          };
        }
      }

      if (position === 'inside') {
        // Move as child of target
        newPages[draggedPageId] = {
          ...draggedPage,
          parentId: targetPageId,
          order: (targetPage.children?.length || 0),
          updatedAt: Date.now()
        };

        newPages[targetPageId] = {
          ...targetPage,
          children: [...(targetPage.children || []), draggedPageId]
        };
      } else {
        // Move as sibling of target
        const targetParentId = targetPage.parentId;
        newPages[draggedPageId] = {
          ...draggedPage,
          parentId: targetParentId,
          updatedAt: Date.now()
        };

        // Get siblings (pages with same parent)
        const siblings = Object.values(newPages)
          .filter(p => p.parentId === targetParentId && !p.isDeleted && p.id !== draggedPageId)
          .sort((a, b) => a.order - b.order);

        // Find target index
        const targetIndex = siblings.findIndex(p => p.id === targetPageId);
        const insertIndex = position === 'before' ? targetIndex : targetIndex + 1;

        // Insert dragged page at the right position
        siblings.splice(insertIndex, 0, draggedPage);

        // Update order for all siblings
        siblings.forEach((page, index) => {
          newPages[page.id] = {
            ...newPages[page.id],
            order: index
          };
        });

        // Update parent's children array if parent exists
        if (targetParentId) {
          const parent = newPages[targetParentId];
          if (parent) {
            newPages[targetParentId] = {
              ...parent,
              children: siblings.map(p => p.id)
            };
          }
        }
      }

      return {
        ...prev,
        pages: newPages
      };
    });
  }, []);

  const handleSelectPage = useCallback((pageId: string) => {
    setState(prev => {
      // Update recent pages
      const newRecent = [pageId, ...prev.recentPageIds.filter(id => id !== pageId)].slice(0, 10);

      return {
        ...prev,
        currentPageId: pageId,
        recentPageIds: newRecent
      };
    });
  }, []);

  const handleToggleExpand = useCallback((pageId: string) => {
    setState(prev => {
      const newExpanded = new Set(prev.expandedPages);
      if (newExpanded.has(pageId)) {
        newExpanded.delete(pageId);
      } else {
        newExpanded.add(pageId);
      }
      return {
        ...prev,
        expandedPages: newExpanded
      };
    });
  }, []);

  const currentPage = useMemo(() =>
    state.currentPageId && state.pages[state.currentPageId] && !state.pages[state.currentPageId].isDeleted
      ? state.pages[state.currentPageId]
      : null,
    [state.currentPageId, state.pages]
  );

  return (
    <ErrorBoundary>
      <div className="App">
        <SidebarNew
          pages={state.pages}
          currentPageId={state.currentPageId}
          recentPageIds={state.recentPageIds}
          onSelectPage={handleSelectPage}
          onCreatePage={handleCreatePage}
          onDeletePage={handleDeletePage}
          onRenamePage={handleRenamePage}
          onToggleFavorite={handleToggleFavorite}
          onRestorePage={handleRestorePage}
          onPermanentDelete={handlePermanentDelete}
          onCreateSubPage={handleCreateSubPage}
          onDuplicatePage={handleDuplicatePage}
          onReorderPages={handleReorderPages}
          expandedPages={state.expandedPages}
          onToggleExpand={handleToggleExpand}
        />
        {currentPage && (
          <Editor
            page={currentPage}
            allPages={state.pages}
            onUpdatePage={handleUpdatePage}
            onSelectPage={handleSelectPage}
            onCreateSubPage={handleCreateSubPage}
          />
        )}
        {showCommandPalette && (
          <CommandPalette
            pages={state.pages}
            onClose={() => setShowCommandPalette(false)}
            onSelectPage={handleSelectPage}
            onCreatePage={handleCreatePage}
          />
        )}
        {showShortcutsHelp && (
          <KeyboardShortcutsHelp onClose={() => setShowShortcutsHelp(false)} />
        )}
        {saveStatus !== 'hidden' && (
          <div className={`save-indicator save-indicator-${saveStatus}`}>
            {saveStatus === 'saving' ? '保存中...' : '✓ 已保存'}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
