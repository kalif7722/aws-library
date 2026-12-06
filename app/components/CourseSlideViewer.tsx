"use client";

import { useEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import "./CourseSlideViewer.css";

type Direction = -1 | 1;

export type CourseSlideViewerProps = {
  src: string;
  title: string;
  position: string;
  onClose: () => void;
  onNavigate?: (direction: Direction) => void;
  canPrevious?: boolean;
  canNext?: boolean;
  width?: number;
  height?: number;
  status?: ReactNode;
  action?: ReactNode;
  protectImage?: boolean;
  onImageError?: (event: SyntheticEvent<HTMLImageElement>) => void;
};

/** Render only while a slide is selected; the native dialog supplies modal focus and Escape. */
export function CourseSlideViewer({
  src, title, position, onClose, onNavigate, canPrevious = true, canNext = true,
  width, height, status, action, protectImage = false, onImageError,
}: CourseSlideViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  const step = (direction: Direction) => {
    if (direction === -1 ? canPrevious : canNext) onNavigate?.(direction);
  };

  return (
    <dialog
      ref={dialogRef}
      className={`course-slide-viewer${onNavigate ? " course-slide-viewer--navigable" : ""}`}
      aria-label={title}
      onClose={onClose}
      onKeyDown={event => {
        if (!onNavigate || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="course-slide-viewer__header">
        <div className="course-slide-viewer__caption" aria-live="polite">
          <strong>{position}</strong>
          <span title={title}>{title}</span>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          className="course-slide-viewer__control course-slide-viewer__close"
          aria-label="Close slide viewer"
          title="Close (Esc)"
          onClick={() => dialogRef.current?.close()}
        >×</button>
      </div>

      <div
        className="course-slide-viewer__stage"
        onTouchStart={event => {
          const finger = event.touches[0];
          swipe.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={event => {
          const start = swipe.current;
          swipe.current = null;
          const finger = event.changedTouches[0];
          if (!start || !finger || event.touches.length) return;
          const dx = finger.clientX - start.x;
          const dy = finger.clientY - start.y;
          if (Math.abs(dx) >= 56 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx > 0 ? -1 : 1);
        }}
      >
        <img
          className="course-slide-viewer__image"
          src={src}
          alt={title}
          width={width}
          height={height}
          draggable={protectImage ? false : undefined}
          onContextMenu={protectImage ? event => event.preventDefault() : undefined}
          onError={onImageError}
        />
      </div>
      {onNavigate && <>
        <button type="button" className="course-slide-viewer__control course-slide-viewer__prev" aria-label="Previous slide" title="Previous (←)" disabled={!canPrevious} onClick={() => step(-1)}>‹</button>
        <button type="button" className="course-slide-viewer__control course-slide-viewer__next" aria-label="Next slide" title="Next (→)" disabled={!canNext} onClick={() => step(1)}>›</button>
      </>}
      {(action || status) && <div className="course-slide-viewer__footer">
        <div className="course-slide-viewer__action">{action}</div>
        {status}
      </div>}
    </dialog>
  );
}
