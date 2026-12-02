/** Closes a dialog with the fade of personal_web_style patterns/fade-in.md (block 4). Where the browser has the
 * `overlay` property the CSS does it; elsewhere the same fade is played with the Web Animations API first. */
export function closeDialog(dialog: HTMLDialogElement) {
  if (!dialog.open) return
  const css = typeof CSS !== 'undefined' && CSS.supports?.('overlay', 'auto')
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (css || reduce || typeof dialog.animate !== 'function') {
    dialog.close()
    return
  }
  // Same values as --fade-modal-out and --fade-modal-scale (styles/tokens/shadows.css)
  const options: KeyframeAnimationOptions = { duration: 180, easing: 'ease-in', fill: 'forwards' }
  const animation = dialog.animate({ opacity: [1, 0], transform: ['none', 'scale(0.97)'] }, options)
  try {
    dialog.animate({ opacity: [1, 0] }, { ...options, pseudoElement: '::backdrop' })
  } catch {
    // The backdrop cannot be animated here: it goes when the dialog closes
  }
  animation.onfinish = () => {
    dialog.close()
    // The next opening starts without the final state (opacity 0)
    dialog.getAnimations({ subtree: true }).forEach((running) => running.cancel())
  }
}
