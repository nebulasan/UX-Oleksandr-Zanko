import { useCallback, useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import closeIcon from '../../assets/close.svg';
import minimizeIcon from '../../assets/minimize.svg';

let cachedCanTransitionDisplay: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedCanTransitionDisplay !== undefined) return cachedCanTransitionDisplay;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedCanTransitionDisplay = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedCanTransitionDisplay;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  onMinimize?: () => void;
  width?: number;
  compactTitle?: boolean;
  lightDismiss?: boolean;
  children: ReactNode;
}

export function Modal({
  isOpen,
  title,
  onClose,
  onMinimize,
  width = 520,
  compactTitle = false,
  lightDismiss = true,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) {
      dialog.close();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void animatedClose();
    }
  }, [isOpen, animatedClose]);

  // Route native Esc / cancel through animated exit when native top-layer exit isn't supported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    const onCancel = (e: Event) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        void animatedClose();
      }
    };

    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [isOpen, animatedClose]);

  // Fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !lightDismiss || !isOpen) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        void animatedClose();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [isOpen, lightDismiss, animatedClose]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const style = { '--modal-width': `${width}px` } as CSSProperties;

  return (
    <dialog
      ref={dialogRef}
      className="se-modal"
      style={style}
      aria-labelledby={titleId}
      onClose={handleClose}
      {...(lightDismiss ? ({ closedby: 'any' } as Record<string, string>) : {})}
    >
      <div className="se-modal__header">
        <h1
          id={titleId}
          className={`se-modal__title ${compactTitle ? 'se-modal__title--compact' : ''}`}
        >
          {title}
        </h1>
        {onMinimize && (
          <button
            type="button"
            className="se-modal__icon-btn"
            onClick={onMinimize}
            aria-label={`Minimize ${title}`}
            title="Minimize"
          >
            <img src={minimizeIcon} alt="" width={16} height={16} />
          </button>
        )}
        <button
          type="button"
          className="se-modal__icon-btn"
          onClick={() => void animatedClose()}
          aria-label={`Close ${title}`}
          title="Close"
        >
          <img src={closeIcon} alt="" width={16} height={16} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
