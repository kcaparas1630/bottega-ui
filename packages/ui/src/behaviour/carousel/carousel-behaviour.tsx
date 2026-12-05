"use client";

import {
  Children,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type CarouselStopState = "done" | "current" | "ahead";

export type CarouselDirection = "forward" | "back";

export type CarouselClassNames = {
  root?: string | undefined;
  slides?: string | undefined;
  slide?: string | undefined;
  controls?: string | undefined;
  previous?: string | undefined;
  next?: string | undefined;
  position?: string | undefined;
  line?: string | undefined;
  travelledLine?: string | undefined;
  stop?:
    | ((
        state: CarouselStopState,
        arriving: CarouselDirection | undefined,
      ) => string)
    | undefined;
  positionText?: string | undefined;
};

export type CarouselBehaviourProperties = {
  label: string;
  children: ReactNode;
  previousName?: string | undefined;
  nextName?: string | undefined;
  slidesName?: string | undefined;
  positionName?: ((position: number, total: number) => string) | undefined;
  slideName?:
    ((position: number, total: number, label: string) => string) | undefined;
  classNames?: CarouselClassNames | undefined;
  previousMark?: ReactNode;
  nextMark?: ReactNode;
  doneMark?: ReactNode;
};

export type CarouselSlideBehaviourProperties = {
  label: string;
  children: ReactNode;
  className?: string | undefined;
};

type SlidePlace = {
  position: number;
  total: number;
  slideName: (position: number, total: number, label: string) => string;
  className: string | undefined;
};

type TravelledStyle = CSSProperties & Record<"--travelled", number>;

const SlidePlaceContext = createContext<SlidePlace>({
  position: 1,
  total: 1,
  slideName: englishSlideName,
  className: undefined,
});

function englishPositionName(position: number, total: number) {
  return `Slide ${String(position)} of ${String(total)}`;
}

function englishSlideName(position: number, total: number, label: string) {
  return `${String(position)} of ${String(total)}: ${label}`;
}

function slideElementsOf(slides: HTMLElement) {
  return Array.from(slides.children).filter(
    (slide) => slide instanceof HTMLElement,
  );
}

function furthestScrollOf(slides: HTMLElement) {
  return slides.scrollWidth - slides.clientWidth;
}

function scrollTargetOf(slides: HTMLElement, slide: HTMLElement) {
  return Math.min(slide.offsetLeft, furthestScrollOf(slides));
}

function nearestSlideTo(slides: HTMLElement) {
  let nearest = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  slideElementsOf(slides).forEach((slide, index) => {
    const distance = Math.abs(
      scrollTargetOf(slides, slide) - slides.scrollLeft,
    );
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });

  return nearest;
}

function lastReachableSlideOf(slides: HTMLElement) {
  const furthest = furthestScrollOf(slides);
  const reachable = slideElementsOf(slides).findIndex(
    (slide) => slide.offsetLeft >= furthest - 1,
  );

  return reachable === -1 ? slideElementsOf(slides).length - 1 : reachable;
}

function stopStateOf(index: number, current: number): CarouselStopState {
  if (index < current) {
    return "done";
  }

  return index === current ? "current" : "ahead";
}

export function CarouselSlideBehaviour({
  label,
  children,
  className,
}: CarouselSlideBehaviourProperties) {
  const place = useContext(SlidePlaceContext);

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={place.slideName(place.position, place.total, label)}
      className={className ?? place.className}
    >
      {children}
    </div>
  );
}

function useCarouselPosition(total: number) {
  const slidesReference = useRef<HTMLDivElement>(null);
  const heading = useRef<number | null>(null);
  const currentReference = useRef(0);
  const hasFollowed = useRef(false);
  const [current, setCurrent] = useState(0);
  const [last, setLast] = useState(Math.max(total - 1, 0));
  const [direction, setDirection] = useState<CarouselDirection>("forward");
  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    const slides = slidesReference.current;
    if (!slides) {
      return;
    }

    function followTheScroll() {
      if (!slides) {
        return;
      }

      const reachable = lastReachableSlideOf(slides);

      setLast(reachable);

      const now = Math.min(nearestSlideTo(slides), reachable);
      if (now !== currentReference.current) {
        if (hasFollowed.current) {
          setDirection(now > currentReference.current ? "forward" : "back");
          setHasMoved(true);
        }

        currentReference.current = now;
        setCurrent(now);
      }

      hasFollowed.current = true;
    }

    function settle() {
      heading.current = null;
    }

    followTheScroll();

    const resizing = new ResizeObserver(followTheScroll);

    resizing.observe(slides);
    slides.addEventListener("scroll", followTheScroll, { passive: true });
    slides.addEventListener("scrollend", settle);

    return () => {
      resizing.disconnect();
      slides.removeEventListener("scroll", followTheScroll);
      slides.removeEventListener("scrollend", settle);
    };
  }, [total]);

  function move(step: number) {
    const slides = slidesReference.current;
    if (!slides) {
      return;
    }

    const from = heading.current ?? nearestSlideTo(slides);
    const to = Math.max(0, Math.min(from + step, lastReachableSlideOf(slides)));
    const slide = slideElementsOf(slides)[to];
    if (to === from || !slide) {
      return;
    }

    heading.current = to;
    slides.scrollTo({ left: scrollTargetOf(slides, slide) });
  }

  return { slidesReference, current, last, direction, hasMoved, move };
}

export function CarouselBehaviour({
  label,
  children,
  previousName = "Previous slide",
  nextName = "Next slide",
  slidesName = "Slides",
  positionName = englishPositionName,
  slideName = englishSlideName,
  classNames = {},
  previousMark,
  nextMark,
  doneMark,
}: CarouselBehaviourProperties) {
  const slideElements = Children.toArray(children);
  const total = slideElements.length;
  const { slidesReference, current, last, direction, hasMoved, move } =
    useCarouselPosition(total);

  if (total === 0) {
    return null;
  }

  const travelledStyle: TravelledStyle = {
    "--travelled": total > 1 ? current / (total - 1) : 1,
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={classNames.root}
      data-direction={direction}
    >
      <div
        ref={slidesReference}
        className={classNames.slides}
        role="group"
        aria-label={slidesName}
        tabIndex={0}
      >
        {slideElements.map((slide, index) => (
          <SlidePlaceContext
            key={index}
            value={{
              position: index + 1,
              total,
              slideName,
              className: classNames.slide,
            }}
          >
            {slide}
          </SlidePlaceContext>
        ))}
      </div>
      {total > 1 && (
        <div className={classNames.controls}>
          <button
            type="button"
            className={classNames.previous}
            aria-label={previousName}
            disabled={current === 0}
            onClick={() => {
              move(-1);
            }}
          >
            {previousMark}
          </button>
          <div className={classNames.position}>
            <span
              className={classNames.line}
              style={travelledStyle}
              aria-hidden="true"
            >
              <span className={classNames.travelledLine} />
              {slideElements.map((_, index) => {
                const state = stopStateOf(index, current);

                return (
                  <span
                    key={index}
                    data-state={state}
                    className={classNames.stop?.(
                      state,
                      state === "current" && hasMoved ? direction : undefined,
                    )}
                  >
                    {state === "done" && doneMark}
                  </span>
                );
              })}
            </span>
            <p className={classNames.positionText} role="status">
              {positionName(current + 1, total)}
            </p>
          </div>
          <button
            type="button"
            className={classNames.next}
            aria-label={nextName}
            disabled={current >= last}
            onClick={() => {
              move(1);
            }}
          >
            {nextMark}
          </button>
        </div>
      )}
    </section>
  );
}
