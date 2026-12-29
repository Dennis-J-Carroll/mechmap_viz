import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import type { Circuit } from "../types";
import { useFNStore } from "../store";

export function TourBar({ circuit }: { circuit: Circuit }) {
  const tourStep = useFNStore((s) => s.tourStep);
  const playing = useFNStore((s) => s.playing);
  const setPlaying = useFNStore((s) => s.setPlaying);
  const tourNext = useFNStore((s) => s.tourNext);
  const tourPrev = useFNStore((s) => s.tourPrev);
  const stopTour = useFNStore((s) => s.stopTour);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => tourNext(), 7000);
    return () => window.clearInterval(t);
  }, [playing, tourNext]);

  if (tourStep < 0 || tourStep >= circuit.tour.length) return null;
  const step = circuit.tour[tourStep];
  const last = tourStep === circuit.tour.length - 1;

  return (
    <div className="fn-tour" role="region" aria-label="Guided tour">
      <div className="fn-tour-progress">
        {circuit.tour.map((s, i) => (
          <span
            key={s.title}
            className={`fn-tour-dot ${i === tourStep ? "is-active" : ""} ${
              i < tourStep ? "is-done" : ""
            }`}
          />
        ))}
      </div>
      <div className="fn-tour-content">
        <h3>{step.title}</h3>
        <p>{step.body}</p>
      </div>
      <div className="fn-tour-controls">
        <button
          className="fn-icon-btn"
          onClick={tourPrev}
          disabled={tourStep === 0}
          aria-label="Previous step"
        >
          <ChevronLeft size={15} />
        </button>
        <button
          className="fn-icon-btn"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause auto-play" : "Auto-play tour"}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          className="fn-icon-btn"
          onClick={last ? stopTour : tourNext}
          aria-label={last ? "Finish tour" : "Next step"}
        >
          {last ? <X size={15} /> : <ChevronRight size={15} />}
        </button>
      </div>
    </div>
  );
}
