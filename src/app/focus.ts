/** The buttons of the exit dialog; the first one gets the focus when the dialog opens. */
export const DIALOG_BUTTONS = ['.board__exit-confirm-cancel', '.board__exit-confirm-confirm'];

const EXIT_BUTTON = '.board__exit';

/** What had the focus on the board before it was rendered again. */
export interface FocusSnapshot {
  selector: string | null;
  isVisible: boolean;
  hadDialog: boolean;
}

/**
 * Tells whether the exit dialog is shown.
 * @param root The app root element.
 * @returns True while the dialog is in the DOM.
 */
function hasDialog(root: HTMLElement): boolean {
  return root.querySelector('[role="dialog"]') !== null;
}

/**
 * Finds a selector that matches the same control in a freshly rendered board.
 * @param element The focused element.
 * @returns The selector, or null for elements that are not board controls.
 */
function describeControl(element: Element): string | null {
  const cardId = element instanceof HTMLElement ? element.dataset.cardId : undefined;
  if (cardId !== undefined) return `.board-card[data-card-id="${cardId}"]`;
  const controls = [EXIT_BUTTON, ...DIALOG_BUTTONS];
  return controls.find((selector: string): boolean => element.matches(selector)) ?? null;
}

/**
 * Remembers the focus before a render replaces the focused element.
 * @param root The app root element.
 * @returns The focused control, whether its focus ring was shown and whether the dialog was open.
 */
export function captureBoardFocus(root: HTMLElement): FocusSnapshot {
  const focused = root.contains(document.activeElement) ? document.activeElement : null;
  return {
    selector: focused ? describeControl(focused) : null,
    isVisible: focused?.matches(':focus-visible') ?? false,
    hadDialog: hasDialog(root),
  };
}

/**
 * Chooses the control that receives the focus: the dialog keeps it while open and returns it to
 * the Exit button when closed. Otherwise only a visible (keyboard) focus is restored.
 * @param snapshot The focus before the render.
 * @param isDialogOpen Whether the new board shows the dialog.
 * @returns The selector of the control, or null to leave the focus alone.
 */
function pickTarget(snapshot: FocusSnapshot, isDialogOpen: boolean): string | null {
  if (isDialogOpen) return (snapshot.hadDialog && snapshot.selector) || DIALOG_BUTTONS[0];
  if (snapshot.hadDialog) return EXIT_BUTTON;
  return snapshot.isVisible ? snapshot.selector : null;
}

/**
 * Puts the focus back after a render.
 * @param root The app root element.
 * @param snapshot The focus before the render.
 */
export function restoreBoardFocus(root: HTMLElement, snapshot: FocusSnapshot): void {
  const selector = pickTarget(snapshot, hasDialog(root));
  if (!selector) return;
  const options = { preventScroll: true, focusVisible: snapshot.isVisible };
  root.querySelector<HTMLElement>(selector)?.focus(options);
}
