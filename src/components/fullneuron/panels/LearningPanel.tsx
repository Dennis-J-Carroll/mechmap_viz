import type { Circuit } from "../types";

const SOURCES = [
  {
    title: "Wang et al. · IOI circuit and path patching",
    url: "https://arxiv.org/abs/2211.00593",
  },
  {
    title: "Olsson et al. · induction heads",
    url: "https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html",
  },
  {
    title: "Hanna et al. · greater-than circuit",
    url: "https://arxiv.org/abs/2305.00586",
  },
  {
    title: "Elhage et al. · toy models of superposition",
    url: "https://transformer-circuits.pub/2022/toy_model/index.html",
  },
  {
    title: "Bricken et al. · sparse autoencoder features",
    url: "https://transformer-circuits.pub/2023/monosemantic-features/index.html",
  },
];

export function LearningPanel({ circuit }: { circuit: Circuit }) {
  return (
    <div className="fn-learning">
      <h2>Learn the mechanism</h2>
      <p className="fn-learning-lead">
        Start with model parts, then ask which parts cause a specific output.
        This map is a component-level teaching diagram of GPT-2 Small.
      </p>

      <section className="fn-lesson">
        <span className="fn-lesson-index">01 / MODEL</span>
        <h3>Read the residual stream</h3>
        <p>
          Each token position carries a vector. Attention heads read vectors
          from the current and earlier positions; their output projections write updates back.
          MLP blocks also read and update the stream. Layer columns show where
          these operations occur, not individual token positions.
        </p>
      </section>

      <section className="fn-lesson">
        <span className="fn-lesson-index">02 / ATTENTION</span>
        <h3>Trace a head from input to output</h3>
        <ol>
          <li>Project each residual vector into query, key, and value vectors.</li>
          <li>Compare a query with current and earlier keys; softmax turns scores into attention weights.</li>
          <li>Weight the values, apply the output projection, and add the result to the residual stream.</li>
        </ol>
        <p>
          A Q or K edge here names a possible read path through that projection.
          An attention pattern alone cannot establish causal effect on an answer.
        </p>
      </section>

      <section className="fn-lesson">
        <span className="fn-lesson-index">03 / EVIDENCE</span>
        <h3>Test a circuit claim</h3>
        <ol>
          <li>Choose a task metric, such as correct-name minus wrong-name logit.</li>
          <li>Compare clean and matched corrupted prompts.</li>
          <li>Patch or ablate a component, then measure metric change with controls.</li>
        </ol>
        <p>
          Observed activation gives a lead. Intervention tests whether that
          activation matters for the chosen prompt and metric. A successful
          patch does not prove a circuit is complete or universal.
        </p>
      </section>

      <section className="fn-lesson">
        <span className="fn-lesson-index">04 / FEATURES</span>
        <h3>Separate heads, neurons, and features</h3>
        <p>
          A head is an attention module; an MLP neuron is one activation
          coordinate inside an MLP. A feature may span many coordinates, and
          one coordinate may respond to several features. Sparse autoencoders
          estimate feature directions, but those directions need validation.
          This view does not display neuron activations or learned features.
        </p>
      </section>

      <section className="fn-lesson fn-lesson--active">
        <span className="fn-lesson-index">TRY / {circuit.family.toUpperCase()}</span>
        <h3>{circuit.name}</h3>
        <p>{circuit.task}</p>
        <p>
          Run Guided tour, select a highlighted component, then inspect its
          stated evidence. Compare the diagram with the linked paper before
          making a claim about a particular head or edge.
        </p>
      </section>

      <section className="fn-lesson fn-learning-sources">
        <h3>Primary sources</h3>
        <ul>
          {SOURCES.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
