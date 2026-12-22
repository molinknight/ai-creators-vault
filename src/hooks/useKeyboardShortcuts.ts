import { useEffect } from 'react';
import type { ViewMode } from '../types/vault';

interface ShortcutHandlers {
  onFocusSearch: () => void;
  onTriggerGacha: () => void;
  onChangeView: (view: ViewMode) => void;
  onToggleTheme: () => void;
  onEscape: () => void;
}

export function useKeyboardShortcuts({
  onFocusSearch,
  onTriggerGacha,
  onChangeView,
  onToggleTheme,
  onEscape,
}: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onEscape();
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        onFocusSearch();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onTriggerGacha();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        onToggleTheme();
      } else if (e.key === '1') {
        onChangeView('masonry');
      } else if (e.key === '2') {
        onChangeView('compact');
      } else if (e.key === '3') {
        onChangeView('list');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onFocusSearch, onTriggerGacha, onChangeView, onToggleTheme, onEscape]);
}
