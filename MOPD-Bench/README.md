# MOPD-Bench Project Page

Static academic project page for **Benchmarking Multi-Teacher On-Policy Distillation for Practical Capability Consolidation**.

- Project page: https://aim-uofa.github.io/MOPD-Bench
- Paper (arXiv): https://arxiv.org/abs/2612.36522
- Code: https://github.com/aim-uofa/MOPD-Bench
- Hugging Face (Models & Data): https://huggingface.co/mopdEvaluation

## Local Preview

From the parent repository root (`aim-uofa.github.io/` or `mopd-project-page/`):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/MOPD-Bench/` (or open `index.html` directly in any browser). No build step or external CDN is required; fonts, figures, vector PDFs, styles, and scripts are all self-hosted inside `static/`.

## Structure

- `index.html`: Metadata, hero, overview, protocol taxonomy, interactive multi-scale results explorer (Three-Scale Summary, Qwen3.5-2B/4B/9B Table 1, Table S10 equal-budget comparison), dynamics & agentic diagnostic galleries, GPU/TPU quick-start commands, and BibTeX section.
- `static/css/index.css`: Warm-Indigo & Alabaster academic design system matching the paper's table/figure palette, responsive breakpoints, and print styles.
- `static/js/index.js`: Progressive-enhancement tabs, method-family highlighting, sortable benchmark columns, clipboard copy, scroll-spy navigation, and high-resolution figure lightbox.
- `static/images/` & `static/pdfs/`: High-resolution PNG renders and original vector PDFs of paper figures and tables.
- `static/fonts/`: Self-hosted `InterVariable.woff2` (`OFL.txt` included).
