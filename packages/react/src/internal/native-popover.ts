import { useEffect, useRef, type RefObject, type ToggleEvent } from 'react';

// Keeps a native popover in step with its state, for Popover and Menu. The
// browser closes it on a press outside and says so with a toggle event a moment
// later. A render in between still has it open in the state, so beforetoggle,
// which comes at once, stops that render from showing it again.
export function useNativePopover(panel: RefObject<HTMLElement | null>, isOpen: boolean, setOpen: (open: boolean) => void, onShown: () => void) {
  const closing = useRef(false);

  // After every render, as open can stay the same while the browser closes it.
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const shown = element.matches(':popover-open');
    if (!isOpen) closing.current = false;
    if (isOpen && !shown && !closing.current) element.showPopover();
    if (!isOpen && shown) element.hidePopover();
  });

  return {
    onBeforeToggle: (event: ToggleEvent<HTMLElement>) => {
      closing.current = event.newState === 'closed' && isOpen;
    },
    onToggle: (event: ToggleEvent<HTMLElement>) => {
      const nowOpen = event.newState === 'open';
      closing.current = false;
      if (nowOpen) onShown();
      setOpen(nowOpen);
    },
  };
}
