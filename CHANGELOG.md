# Changelog

All notable changes to Pulsar are documented here.

## [0.3.0] - 2026-01-02

### Added

- **Library mode:** answer questions from saved pages only, with `[n]` citations to the local index and no web requests. Follow-up questions are contextualized with the previous question.
- **Source reader:** clicking a source opens its saved text in the right panel with the quoted snippet highlighted, plus a button to open the original in the browser.
- **Model download wizard:** downloads the GGUF model in-app with resumable `.part` files, SHA256 verification, progress events, and cancellation.
- **History management:** sidebar search (`Ctrl+P`), inline renaming (`F2`), and pinning sessions to the top.
- **Go deeper:** a button on the last answer runs a deeper research pass that plans new queries around gaps in the previous answer.
- **Save to file:** export a conversation to `data/exports/*.md`.
- **Update check:** Settings can query the latest GitHub release and open its page.
- Keyboard shortcuts: `Ctrl+P` history search, `Ctrl+B` sources panel, `Esc` stops generation.
- Advanced engine settings and diagnostics are collapsed under a disclosure section.

### Changed

- Composer modes are Search, Research, and Library; local-only answers are toggled with the Web switch instead of a separate Answer tab.
- Exported Markdown includes the list of sources under each assistant answer.
- Library statistics show when the library was last updated.

## [0.2.1] - 2026-12-02

### Security

- Restrict `llama-server` CORS to localhost origins so arbitrary websites cannot call the local inference API.
- Update `cookie` to 0.18.3 (GHSA-8wcq-xq25-7fhm, CVE-2026-140014).

## [0.2.0] - 2026-12-02

### Added

- Automatic GPU layer selection based on available VRAM.
- Context reuse cache, parallel source reading, and `requestAnimationFrame` text rendering.
- Four themes: Pulsar, Graphite, Taiga, and Paper.
- Bundled Inter and Literata fonts with Cyrillic support and text size settings.
- Answer path metrics: time to first token, prompt size, generation speed.
- Speed test in settings.
- Unsloth Qwen3-4B-Instruct-2507 Q4_K_M model fetch script with SHA256 verification.
- Portable release packaging, checksums, and engine source snapshot.

### Changed

- Shorter prompt and improved source selection.
- Stronger citation and entity coverage checks.

### Known limitations

- Unsigned Windows executable.
- Portable-only distribution; no installer or auto-updater.
- Model weights are downloaded separately because of GitHub release asset limits.
