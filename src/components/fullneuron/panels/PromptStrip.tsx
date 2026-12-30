import { ArrowRight } from "lucide-react";
import type { Circuit } from "../types";

export function PromptStrip({ circuit }: { circuit: Circuit }) {
  return (
    <div className="fn-prompt">
      <span className="fn-prompt-label">prompt</span>
      <div className="fn-prompt-tokens">
        {circuit.prompt.map((tok, i) => (
          <span
            key={i}
            className={`fn-token ${tok.tag ? `fn-token--${tok.tag}` : ""}`}
          >
            {tok.t}
            {tok.tag && <sup className="fn-token-tag">{tok.tag}</sup>}
          </span>
        ))}
        <span className="fn-token fn-token--blank">___</span>
        <ArrowRight size={14} className="fn-prompt-arrow" aria-hidden />
        <span className="fn-token fn-token--answer">{circuit.completion}</span>
      </div>
      <p className="fn-prompt-task" title={circuit.task}>
        {circuit.task}
      </p>
    </div>
  );
}
