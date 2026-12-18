"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import "./Carousel.css";

export type CarouselProps = {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  snap?: boolean;
};

type Metrics = { atStart: boolean; atEnd: boolean; visible: number; offset: number };

/** Mouse moves further than this between press and release count as a drag, not a click. */
const DRAG_THRESHOLD = 5;

/** Horizontal scroller: drag, wheel, trackpad or arrows. Every carousel shares the same controls. */
export function Carousel({ children, className, ariaLabel = "Carousel", snap = false }: CarouselProps): React.ReactElement {
  const count = Children.count(children);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const [dragging, setDragging] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>({ atStart: true, atEnd: false, visible: 1, offset: 0 });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (track == null) return;
    const max = track.scrollWidth - track.clientWidth;
    setMetrics({
      atStart: track.scrollLeft <= 1,
      atEnd: track.scrollLeft >= max - 1,
      visible: Math.min(track.clientWidth / track.scrollWidth, 1),
      offset: max > 0 ? track.scrollLeft / track.scrollWidth : 0,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (track == null) return undefined;
    requestAnimationFrame(measure);
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, count]);

  useEffect(() => {
    function onMove(event: MouseEvent): void {
      const track = trackRef.current;
      if (!drag.current.active || track == null) return;
      const distance = event.pageX - drag.current.startX;
      if (Math.abs(distance) > DRAG_THRESHOLD) drag.current.moved = true;
      track.scrollLeft = drag.current.startScroll - distance * 1.6;
    }
    function onUp(): void {
      if (!drag.current.active) return;
      drag.current.active = false;
      setDragging(false);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  function onMouseDown(event: React.MouseEvent<HTMLDivElement>): void {
    const track = trackRef.current;
    if (track == null || event.button !== 0) return;
    drag.current = { active: true, startX: event.pageX, startScroll: track.scrollLeft, moved: false };
    setDragging(true);
  }

  /** A drag that ends on a card must not open it. */
  function onClickCapture(event: React.MouseEvent<HTMLDivElement>): void {
    if (!drag.current.moved) return;
    event.preventDefault();
    event.stopPropagation();
    drag.current.moved = false;
  }

  function scrollByCard(direction: 1 | -1): void {
    const track = trackRef.current;
    if (track == null) return;
    const card = track.firstElementChild as HTMLElement | null;
    const gap = Number.parseInt(getComputedStyle(track).columnGap, 10) || 0;
    track.scrollBy({ left: direction * ((card?.offsetWidth ?? track.clientWidth * 0.9) + gap), behavior: "smooth" });
  }

  const scrollable = !(metrics.atStart && metrics.atEnd);

  return (
    <div className={["carousel", snap && "snap", className].filter(Boolean).join(" ")} role="region" aria-label={ariaLabel}>
      <div
        ref={trackRef}
        className={`carousel-track${dragging ? " is-dragging" : ""}`}
        onMouseDown={onMouseDown}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
      >
        {children}
      </div>
      {count > 1 && scrollable && (
        <div className="carousel-controls">
          <div className="carousel-indicator" aria-hidden="true">
            <div
              className="carousel-indicator__thumb"
              style={{ width: `${metrics.visible * 100}%`, left: `${metrics.offset * 100}%` }}
            />
          </div>
          <div className="carousel-navigation">
            <button
              type="button"
              className="carousel-nav-button"
              aria-label="Previous slide"
              onClick={() => !metrics.atStart && scrollByCard(-1)}
              aria-disabled={metrics.atStart}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="carousel-nav-button"
              aria-label="Next slide"
              onClick={() => !metrics.atEnd && scrollByCard(1)}
              aria-disabled={metrics.atEnd}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
