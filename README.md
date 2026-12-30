# 🧠 MechMap Viz — Mechanistic Interpretability Visualization

> **Collaborative circuit discovery in GPT-2 transformers**

An interactive visualization and annotation platform for mechanistic interpretability research. Map the hidden circuits inside transformer models — document attention heads, MLP blocks, and trace information flow paths through the neural network's black box.

## ✨ Features

### 🔍 Transformer Architecture Visualization
- Interactive layered view of transformer architectures (GPT-2 Small/Medium/Large/XL)
- Click-to-select attention heads and MLP blocks
- Color-coded importance levels (High/Medium/Low/Unknown) with note indicators
- Configurable model presets and custom architectures

### 📝 Component Annotations
- Annotate individual attention heads and MLP blocks with research findings
- Tag components with predefined labels: *Induction Head*, *Copy Head*, *Name Mover*, *S2 Inhibition*, *Factual Recall*, and more
- Rate component importance for prioritizing research focus
- Full-text notes for detailed documentation

### 🔗 Circuit Path Discovery
- **Map information flow** through the transformer by creating CircuitPaths
- Define ordered sequences of components that form functional circuits
- Label each node's role: *Source*, *Relay*, *Amplifier*, *Inhibitor*, *Sink*
- Track signal types: *positional*, *content*, *name*, *fact*
- Confidence levels: *Verified*, *Likely*, *Speculative*
- Circuit types: *Induction*, *Factual Recall*, *Copy*, *Inhibition*, *Boosting*

### Guided Circuit Map
- Open `/full-neuron` from the workbench to explore a GPT-2 Small schematic with 144 attention heads, 12 MLP blocks, and residual-stream markers.
- Follow guided IOI, induction, and Greater-Than tours; use Learn, Ledger, and Inspect panels to move from mechanism basics to component evidence.
- Confidence labels distinguish findings reported in papers from illustrative links. The map does not run GPT-2 or display individual neuron activations.

### 👥 Collaborative Research
- **Contributor profiles** for multi-researcher projects
- **Comments & discussions** on annotations and circuits
- **Threaded replies** for structured research discourse
- **Public/private projects** for open science or private research
- **Export** to JSON or Markdown for papers and documentation

### 🗄️ Database-Backed Persistence
- SQLite database via Prisma ORM — all annotations, circuits, and comments persisted
- Full CRUD API for projects, annotations, circuit paths, and comments
- Import/export for backup and sharing

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Generate Prisma client & create database
npx prisma generate
npx prisma migrate dev --name init

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start mapping circuits.

## 🗄️ Database

Uses SQLite (via Prisma) for zero-config setup. The database file is created at `prisma/dev.db`.

### Schema Overview

| Model | Purpose |
|-------|---------|
| **Contributor** | Researchers working on circuit discovery |
| **Project** | Model configuration + research context |
| **Annotation** | Findings about specific heads/MLPs |
| **CircuitPath** | Discovered information flow paths |
| **PathNode** | Individual component in a circuit path |
| **Comment** | Discussion threads on annotations & circuits |

### Database Commands

```bash
# Push schema changes (development)
npm run db:push

# Create a migration
npm run db:migrate

# Reset database
npm run db:reset

# Open Prisma Studio (visual DB browser)
npx prisma studio
```

## 📁 Project Structure

```
mechmap-viz/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/
│   │   ├── api/             # REST API routes
│   │   │   ├── projects/    # CRUD for projects
│   │   │   ├── annotations/ # CRUD for annotations
│   │   │   └── export/      # JSON/Markdown export
│   │   ├── globals.css      # Theme & design tokens
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Main app page
│   ├── components/
│   │   ├── transformer/     # Core visualization components
│   │   │   ├── TransformerVisualization.tsx
│   │   │   ├── TransformerLayer.tsx
│   │   │   ├── AttentionHead.tsx
│   │   │   ├── MLPBlock.tsx
│   │   │   ├── AnnotationPanel.tsx
│   │   │   ├── ConfigPanel.tsx
│   │   │   ├── ProjectSelector.tsx
│   │   │   ├── Legend.tsx
│   │   │   └── Stats.tsx
│   │   └── ui/              # shadcn/ui components
│   ├── hooks/
│   │   └── useProjects.ts   # Data fetching hook
│   ├── lib/
│   │   ├── db.ts            # Prisma client singleton
│   │   ├── store.ts         # Zustand state management
│   │   └── utils.ts         # Utility functions
│   └── types/
│       ├── transformer.ts   # Core type definitions
│       └── api.ts           # API type definitions
├── package.json
└── next.config.ts
```

## 🔬 Research Context

This tool supports **mechanistic interpretability** research: testing how model components contribute to a particular behavior. Key concepts:

- **Attention heads**: Route information between current and earlier token positions; a head's observed role depends on task and context.
- **MLP blocks**: Transform each token position's residual vector. Their internal neurons and learned features are distinct from attention heads.
- **Circuits**: Candidate paths linking components to a chosen behavior and metric; intervention helps test causal claims.
- **Superposition**: Multiple features can share model dimensions, so one neuron need not correspond to one concept.

### Guided examples

| Example | What the map teaches | Primary source |
|---------|----------------------|----------------|
| **IOI** | Duplicate-token, S-inhibition, and name-mover roles in an indirect-object task | [Wang et al.](https://arxiv.org/abs/2211.00593) |
| **Induction** | Prefix matching and copying; the drawn previous-token-to-induction pair is illustrative | [Olsson et al.](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html) |
| **Greater-Than** | Year-suffix information flow and MLP contributions to later-ending preference | [Hanna et al.](https://arxiv.org/abs/2305.00586) |

## 🛠️ Tech Stack

- **Next.js 16** — React framework with App Router
- **TypeScript 5** — Type safety
- **Tailwind CSS 4** — Styling
- **shadcn/ui** — Component library
- **Prisma** — Database ORM (SQLite)
- **Zustand** — State management
- **Framer Motion** — Animations

## 📄 License

MIT
