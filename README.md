# Language Support Toolkit

**Live toolkit:** [Language Support Toolkit](https://www.languagesupporttoolkit.app/). Use this address in workshop materials and shared links.

The [former GitHub Pages address](https://lenguajelabs-design.github.io/Language-Support-Toolkit./) redirects to the custom domain. See the [migration record](docs/custom-domain-migration.md) for configuration and verification details.

A lightweight companion website for **Every Lesson Is a Language Lesson**, a November 2026 professional-development workshop for teachers working with multilingual learners.

The site is intentionally a teaching resource—not an AI chatbot. It helps teachers identify a language demand, select a fitting scaffold, create a draft with their school-approved AI tool, and review it before teaching.

## Included

- Responsive homepage with the NOTICE → SCAFFOLD → CREATE → REVIEW framework
- Seven dedicated strategy routes: Adapt a Text, Build a Word Bank, Translate a Visual, Support Speaking, Scaffold Writing, Find Language Demands, and Create Lesson Slides
- Before-and-after classroom examples, including a Grade 4 landforms word bank
- Strategy pages open directly on customizable AI prompts, with examples, rationale, and teaching tips alongside
- Copy before an optional full-prompt preview, with teacher-review reminders and a manual-copy fallback
- A four Key Language Uses planning reference and independent-resource disclaimer
- Keyboard-accessible navigation, semantic HTML, direct hash links, and phone-first layouts

## Local development

Prerequisite: Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the printed local URL. Run the prompt-personalization regression checks with `npm test` (Node.js 22.6 or newer). Run a production check with:

```bash
npm run build
```

Use a local preview for site changes and user review. Publish only when explicitly requested.

## Motion

Ribbons, headline words and the highlighter come from LinguaFlow Teacher; hills and rising letters come from My Multilingual Family. Styles live in `src/motion.css`, with components in `src/components/motion/`. The hero has a Pause motion button, and everything holds still when a visitor prefers reduced motion. Motion stays decorative: content must be complete without it or without JavaScript.

## Editing content

Strategy text, examples, prompts, and links live in [`src/data/strategies.ts`](src/data/strategies.ts). Shared personalization and the specialized text-adaptation, word-bank, writing, speaking, and language-demands builders live in [`src/lib/prompt.ts`](src/lib/prompt.ts). `buildStrategyPrompt` selects the same builder for the form and regression checks. Components stay intentionally small and reusable in `src/components/`, so an educator can update the instructional content without redesigning pages.

Every strategy accepts an optional learning objective and classroom observations, with or without a reported proficiency level. Blank speaking and writing goals request a clearly labeled inference from the lesson material rather than substituting a preset goal.

Scaffold Writing also accepts optional preparation evidence, text type, purpose, audience, and a requested support. It asks the teacher's chosen AI tool to prepare one next move in the Teaching and Learning Cycle, with student material, facilitation, ownership, and evidence for adjusting support. A support preference does not establish readiness for independent writing. See [the instructional review cases](docs/writing-prompt-review.md) for the source basis and remaining output-quality checks.

Support Speaking accepts an optional discussion question, material list, and rehearsal duration. Its discussion card includes rotating speaker/listener responsibilities and time to refine an idea; the separate teacher guide includes participation routes, observable checks and support adjustments. The 1-, 3-, and 5-minute schedules include thinking, both exchanges and refinement; timings remain adjustable suggestions. See [the speaking review cases](docs/speaking-prompt-review.md).

Find Language Demands asks for up to three evidence-linked priorities and one first move, distinguishing lesson demands, teacher observations and possible barriers. An optional response requirement is available under More lesson context. It is not saved. The brief includes a content/language check and an adjustment, not a complete resource pack or a learner diagnosis. See [the language-demands review cases](docs/language-demands-prompt-review.md).

Only grade, subject, language, proficiency, and resource preferences are saved for the browser-tab session. Lesson-specific text, including goals, objectives, and learner observations, is excluded when saving and restoring preferences.

Build a Visual Word Bank defaults to about 8–10 words in a four-column table: vocabulary, kid-friendly meaning, image, and home-language translation. A blank language produces an empty column for families to complete; named languages request separate translated versions. An optional topic adds context and is not saved. The prompt requests approximately five words per A4 page, embedded images, and PDF plus editable Word output when supported, without verification labels, review pages, or a practice companion.

The word-bank prompt explicitly requests native image generation at the best supported quality, individual images that illustrate each definition, and inspection and replacement of weak visuals when those tools are available. It keeps the table text editable and uses suitable licensed images as a fallback when generation is unavailable. These instructions request capabilities in the teacher's chosen AI tool; the toolkit itself does not generate or inspect images.


## Links and static hosting

The site uses hash-based routes (for example `/#/strategy/build-a-word-bank`). This keeps individual strategy links working on static hosts—including GitHub Pages—without server-side route rewrites. Relative build asset paths let the same `dist` output work at a domain root or the GitHub Pages project path. Keep Vite's `base` set to `./` when publishing to either host.

GitHub Pages hosts the public address above. The existing Sites publication remains a working copy of the toolkit. Its `.openai/hosting.json` retains the existing Site identity. The service worker checks the network first for page navigation so returning visitors receive current releases, with an offline fallback when available.

## GitHub Pages

The workflow at `.github/workflows/deploy.yml` runs the prompt tests and production build for pull requests to `main`. Pushes to `main` deploy the tested `dist` folder to GitHub Pages; pull requests do not deploy.

1. Create a GitHub repository and push this project to its `main` branch.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Push to `main`, then use the workflow’s deployment URL.

For `www.languagesupporttoolkit.app`, follow the [custom-domain migration guide](docs/custom-domain-migration.md). Keep the Actions deployment workflow and relative Vite base; configure the domain in repository Pages settings, without adding a `CNAME` file.

No accounts, file uploads, AI integrations, analytics, or student data collection are included.

## Consolidated word bank and lesson slides

Create Lesson Slides adds content and language objectives, deck length, visual style, and optional vocabulary visuals, modeled examples, sentence starters and partner talk. Its editable presentation brief requests the best available image generation or full-resolution image search, with factual, licensing and capability checks. Three illustrative sample slides connect a learning target, vocabulary and a final explanation. The seven-card library uses four cards above three centered cards on wide screens and fewer columns on smaller screens.

The word bank combines the newer textbook brief, optional topic and centered image placement with the published image-generation, print-resolution, licensing and fallback instructions. Photos may crop around a clear subject; diagrams retain their labels and relationships. Student text remains editable.

The toolkit only creates prompts; teachers use their chosen AI or presentation tool to generate resources. Slide topics, objectives, words and choices remain outside browser preferences. Phase 5 also updates Translate a Visual.

## Phase 5 · Translate a Visual

The visual prompt requests a finished bilingual image using the most capable suitable image tool at its highest supported quality. It preserves English labels and source relationships, protects precise charts and models, requests inspection when available, and falls back to a usable bilingual companion key. Grade, subject, target language/script and optional shared lesson context personalize the brief. A missing target language triggers a question in the chosen AI tool rather than an invented language.

The example uses prepared English and Spanish water-cycle images with a companion key. Teachers attach their own source image in their approved AI tool; the toolkit has no upload or image-generation integration. The prompt can request capabilities but cannot enable unavailable tools or guarantee image or translation quality.
