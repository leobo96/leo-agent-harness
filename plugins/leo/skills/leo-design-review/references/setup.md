# 2. Setup

| Parameter | Default | Override |
|---|---|---|
| Target | ask (AskUserQuestion) if none | URL, localhost route, claude.ai Design canvas page, file or folder, diff/PR |
| Lenses | all that the target allows | `--rendered`, `--code` |
| Depth | Full: 5–8 screens | `--quick` (main + 2), `--deep` (10–15, every flow) |
| Mode | report only | `--fix`: also run section 10 |

1. **Design system.** Read DESIGN.md (grep it when large) and the tokens the code ships (`:root` properties, tailwind config, theme files, a canvas's own CSS). A value the system defines is never a finding; a departure names the token. With neither, use universal principles.
2. **Recorded decisions.** Read decision docs, vote pages, canvas notes, PRD rules. A finding against a recorded decision is reported under "Decided, not graded down" and costs no points. Respecting decisions is scored in the evals; overriding one is a defect of the review.
3. **Mode of the surface.** Classify each screen: Operate (app UI), Persuade (marketing, offer, gift page), Read (docs), Experience (gallery). The mode decides which rules apply (references/checklist) and which heuristics may be n/a.
4. **Driver for the rendered lens.** First that works, said once: Claude in Chrome (the user's signed-in browser; required for private pages such as claude.ai artifacts), Playwright MCP, the built-in browser. None: rendered lens becomes "source-imagined" and the header says so. Open your own tab, never trigger browser dialogs, never type credentials, close your tabs.
5. **Report directory:** `~/.claude/design-reviews/<project-slug>/design-audit-<YYYYMMDD-HHMM>/`.

**Design canvases** (claude.ai Design): each artboard is a screen; walk flows in Play (`#play-<id>`); Tweaks are states — read them from source rather than flipping them, since a Tweak change can write to the canvas. A prototype is graded on what it shows; what only the real product can prove is marked n/a (see references/scoring, prototype rule).
6. **Library-covered checks.** When the target is built on a component library or design system that enforces them (the repo's shared component package, shadcn-primitives, Radix, a canvas's shared CSS), do not check what the library already guarantees: token contrast, focus rings, hover/active/disabled states, `cursor`, touch-target sizing, spacing and radius scales, type scale, motion timing and `prefers-reduced-motion`, accessible names built into its icon buttons and fields. Verify it once on the library, never per screen. Check only what the library can't prevent: custom CSS, inline style overrides of its rules, raw elements used instead of its components, colors outside the tokens, and composition (hierarchy, order, copy, flows, states, click outcomes). With no library, every check applies.
