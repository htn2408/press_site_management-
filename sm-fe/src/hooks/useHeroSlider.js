import { useState, useEffect, useCallback } from "react";
import { HERO_SLIDES } from "../constants/homeData.js";

const AUTOPLAY_MS = 4000;

export default function useHeroSlider(slides = HERO_SLIDES) {
  const activeSlides = Array.isArray(slides) && slides.length > 0 ? slides : HERO_SLIDES;
  const total = activeSlides.length;
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  const safeIndex = current % total;

  const show = useCallback(
    (index) => setCurrent((index + total) % total),
    [total]
  );

  const next = useCallback(
    () => setCurrent((c) => (c + 1) % total),
    [total]
  );
  const prev = useCallback(
    () => setCurrent((c) => (c - 1 + total) % total),
    [total]
  );

  const toggleAutoplay = useCallback(() => setPlaying((p) => !p), []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [playing, next]);

  return {
    current: safeIndex,
    slide: activeSlides[safeIndex],
    slides: activeSlides,
    goTo: show,
    next,
    prev,
    playing,
    toggleAutoplay,
  };
}
