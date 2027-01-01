# Pulsar

**A local research station for Windows** — a private LLM engine, web search, page reading, citations, and an offline library. No accounts, no cloud AI APIs, no telemetry.

[![CI](https://github.com/zenixx5678/pulsar/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/zenixx5678/pulsar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/zenixx5678/pulsar)](https://github.com/zenixx5678/pulsar/releases/latest)

[English](README.md) | [Русский](README.ru.md)

[![Support Pulsar on DonationAlerts](https://img.shields.io/badge/Support%20Pulsar-DonationAlerts-FF6B35?style=for-the-badge&labelColor=1f2328)](https://www.donationalerts.com/r/zenixx5678)

[![Watch the 36-second Pulsar demo](docs/media/pulsar-promo-poster.webp)](https://cdn.jsdelivr.net/gh/zenixx5678/pulsar@main/docs/media/pulsar-promo.mp4)

**Watch the 36-second demo (MP4)** — plays in your browser · [download from the repository](docs/media/pulsar-promo.mp4) · English captions; the app interface in the recording is Russian.

**Version:** 0.3.0 · **Platform:** Windows 10/11 x64 · **UI language:** Russian

**Download:** [latest release](https://github.com/zenixx5678/pulsar/releases/latest)

## Download and run

1. Download `Pulsar-0.3.0-win64-portable.zip` from [Releases](https://github.com/zenixx5678/pulsar/releases/latest).
2. Extract the archive to any folder.
3. Download the model (~2.4 GB) and verify its SHA256:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\fetch-model.ps1
```

The model is not included in the ZIP because GitHub limits each release asset to 2 GiB, while the weights are 2.33 GiB. The script downloads `Qwen3-4B-Instruct-2507-Q4_K_M.gguf` from the Unsloth repository and verifies its hash.

4. Run `Pulsar.exe`.

> The executable is unsigned, so Windows SmartScreen may show a warning. Download only from this repository's Releases and verify `SHA256SUMS.txt`.

## What's new in 0.3.0

- **Pulsar remembers.** A new Library mode answers questions only from saved pages, with citations and no web requests. Short follow-ups keep the topic of the previous question.
- **Built-in source reader.** Sources open as saved text in the right panel with the quoted fragment highlighted, plus a link to the original page.
- **Model download inside the app.** If the model is missing, a wizard downloads it from Hugging Face with resume support, SHA256 verification, and a stop button.
- **History that scales.** Search history with `Ctrl+P`, rename in place with `F2`, and pin important sessions to the top.
- **Go deeper.** One click on the last answer starts a research pass that targets gaps in the previous answer.
- **Export and updates.** Save a conversation to `data/exports/*.md` and check for new releases from Settings.
- **Cleaner workspace.** Engine tuning and diagnostics moved under an expandable section; the composer now uses a Web toggle instead of a separate Answer tab.

## What's new in 0.2.1

- **Local CORS access is closed.** `llama-server` now accepts CORS requests only from localhost, so third-party websites cannot reach the local engine API. The app talks to the engine from Rust, so its operation is unaffected.

## What's new in 0.2.0

- **Faster answers.** The engine picks the number of layers based on free video memory: on a GTX 1650 4 GB, Qwen3-4B fits entirely on the GPU. When memory is tight, the number of layers is reduced automatically.
- **Less waiting.** The prompt is shorter, context reuse caching is enabled, sources are read in parallel, and streamed answer text is rendered through `requestAnimationFrame`.
- **Four themes.** Pulsar (amber), Graphite (blue), Taiga (green), and the light Paper theme. A theme applies instantly without restarting the engine. The startup screen background with its glow and pulses can be disabled in Appearance settings.
- **Built-in typography.** Inter for the interface and Literata for answers, with full Cyrillic support. The fonts are bundled with the app and work offline; text size is adjustable.
- **Measurability.** The Answer path panel shows time to first token, prompt size, and generation speed. The Check speed button in Settings benchmarks your machine on a realistic prompt.

Existing `settings.json` files and history load without migrations: new fields receive default values.

## Features

- **Answer** — local Qwen3-4B-Instruct-2507 Q4_K_M inference without an internet connection.
- **Search** — one pass over the web: multiple search adapters, page reading, source selection, and an answer with `[n]` citations.
- **Research** — more queries and sources, with a longer structured answer.
- **Library** — pages you have read are stored in SQLite with full-text search (FTS5) and remain available offline.
- **Citations** — every `[n]` link in an answer opens the matching source in the panel on the right.
- **Honesty** — if the sources do not cover an entity in the question (for example, a specific graphics card), the model must say so instead of inventing compatibility or specifications.

Search has no application-level quotas. External search engines may rate-limit requests; caching and the local index reduce the load. For a mode that does not depend on external engines at all, work from your saved library.

## Privacy and network access

Local inference, the library, history, and settings stay on your machine. There are no accounts, no cloud AI APIs, and no telemetry.

Web search is different: when you use Search or Research, your queries are sent to external search providers, and reading a page sends a request to that website. Search queries and fetched pages are cached locally. Use the library when you want to work without any network requests.

## Portable setup

Copy the entire `Pulsar` folder to any location and run `Pulsar.exe`. No installation or administrator rights are required.

```
Pulsar\
  Pulsar.exe
  Icon.png
  engine\
    llama-server.exe
    ggml*.dll
    llama*.dll
    mtmd.dll
  llm\
    models\
      qwen3-4b-instruct-2507-q4_k_m.gguf
  data\            <- created on first launch
  scripts\
    fetch-model.ps1
    verify-release.ps1
  licenses\
  README.md
  README.ru.md
  README.en.md
  THIRD-PARTY.md
  LICENSE
```

Requirements:

- Windows 10/11 x64 and WebView2 Runtime (already included in Windows 11);
- a Vulkan-capable GPU (NVIDIA GTX 1650 4 GB or newer recommended), or CPU inference;
- 8 GB RAM minimum, 16 GB recommended;
- about 4 GB of disk space: the model is ~2.5 GB, plus the index and cache.

If the model is missing, `Pulsar.exe` reports it; run `scripts\fetch-model.ps1` and start the app again. The first launch takes a few seconds: the app starts `llama-server.exe`, checks engine health, and only then opens the workspace. Later launches are faster because the engine loads from the OS cache.

## Verifying file integrity

The release includes `SHA256SUMS.txt`. To check a downloaded file:

```powershell
Get-FileHash .\Pulsar-0.3.0-win64-portable.zip -Algorithm SHA256
```

The hash must match the corresponding line in `SHA256SUMS.txt`. For the model:

```powershell
Get-FileHash .\llm\models\qwen3-4b-instruct-2507-q4_k_m.gguf -Algorithm SHA256
# 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597
```

## One data folder

All mutable data lives only in `data\` next to `Pulsar.exe`:

| Path | Purpose |
| --- | --- |
| `data\pulsar.db` | sessions, messages, read pages, chunks, FTS index |
| `data\settings.json` | engine, generation, and search settings |
| `data\logs\` | engine, Tauri, and pipeline logs |
| `data\cache\` | cached search queries and pages |
| `data\webview\` | WebView2 profile |
| `data\tmp\` | temporary files; TMP/TEMP are redirected here |

To reset the app, close it and delete `data\`. To move Pulsar to another computer, copy the entire `Pulsar` folder including `data\`; your history and index will be preserved.

The `PULSAR_ROOT` environment variable lets you set the application root explicitly (the folder containing `engine\`, `llm\`, and `data\`).

## How it works

- **Shell:** Tauri 2 + React 19 + Zustand, a custom title bar, four themes (three dark and one light), and bundled Inter and Literata.
- **Orchestrator:** Rust backend inside Tauri, with shared `pulsar-core`, `pulsar-search`, and `pulsar-brain` crates.
- **LLM:** `llama.cpp` with a Vulkan backend and CPU fallback, OpenAI-compatible SSE, and exact `usage`/`timings` in the final chunk. The supervisor starts the engine, checks `/health`, and reuses an engine already running on port `8099`.
- **Search:** DuckDuckGo HTML, Bing HTML, Wikipedia API (one exact query anchored to the question; Russian or English based on the query language), and Bing News RSS. Results are merged with Reciprocal Rank Fusion and then ranked heuristically. Wikipedia has been limiting anonymous API requests in 2026, so its adapter is best-effort and does not affect the other engines.
- **Reading:** encoding-aware fetching, main-text extraction, removal of navigation, comments, and ads, and structural `article`/`main`/`body` boundaries.
- **Memory:** SQLite (WAL), pages and chunks, FTS5 with a LIKE fallback, and a search query cache.
- **Reliability:** strict citation rules, entity coverage checks for the question, and removal or verification of invented source numbers.

## Build from source

You need Rust (MSVC toolchain, version pinned in `rust-toolchain.toml`), Node.js 22+, pnpm 12+, CMake/Ninja, and Visual Studio Build Tools (or portable MSVC). For the Vulkan build of llama.cpp, you also need the Vulkan SDK. The llama.cpp version and engine build commands are described in [docs/ENGINE.md](docs/ENGINE.md).

```powershell
# frontend
pnpm install
pnpm build

# Tauri dev mode (Vite + Rust)
pnpm tauri dev

# release build; bundle.active=false, so only the exe is produced
pnpm tauri build
```

The engine source is not stored in the git repository: use the source archive from Releases or follow [docs/ENGINE.md](docs/ENGINE.md). The engine is built separately from `engine-src\llama.cpp-master`:

```powershell
cmake -S engine-src\llama.cpp-master -B engine-src\llama.cpp-master\build-vulkan -G Ninja `
  -DCMAKE_BUILD_TYPE=Release -DGGML_VULKAN=ON
cmake --build engine-src\llama.cpp-master\build-vulkan --target llama-server
```

Copy `llama-server.exe` and all `ggml*.dll`, `llama*.dll`, and `mtmd.dll` files into `engine\`. The Q4_K_M model can be downloaded with `scripts\fetch-model.ps1`; it is placed at `llm\models\qwen3-4b-instruct-2507-q4_k_m.gguf`.

The ready-to-use portable folder is assembled by:

```powershell
# slim package without the model (the GitHub release is built this way)
powershell -ExecutionPolicy Bypass -File scripts\package-portable.ps1 -SkipModel

# full package with the model for local distribution
powershell -ExecutionPolicy Bypass -File scripts\package-portable.ps1
```

The result is `release\Pulsar\` with the exe, engine, scripts, docs, and an empty `data\` folder. The release ZIP and `SHA256SUMS.txt` are produced by `scripts\build-release.ps1` after the release tag is created.

### Scout and LoRA

Both files are optional. Pulsar works normally without them.

- `llm\scout\pulsar-scout.gguf` — a tiny query planner. When present, it starts as a second `llama-server` on port `8100`. Research mode gets three additional queries from it; on failure, Pulsar falls back to Qwen3-4B and heuristics.
- `llm\loras\pulsar-lora.gguf` — a LoRA adapter for Pulsar's writing style. The main engine picks it up through `--lora`.

Training, GGUF export, and verification are described in [training/README.md](training/README.md).

## Troubleshooting

- **"Engine is not running"** — check `data\logs\engine.log` and whether port `8099` is free. The port can be changed in Settings.
- **Slow on 4 GB VRAM** — keep Automatically choose layers enabled: the engine picks the offload split and backs off when memory is tight. In manual mode, reduce the number of layers or the context size; the quantized KV cache is enabled by default.
- **Search returned few results** — external engines may be rate-limiting requests; try again later or use the library.
- **No WebView2** — install the WebView2 Runtime from Microsoft.
- **Need a clean start** — close the app and delete `data\`.

## Licenses

Pulsar source code is MIT-licensed. The Qwen3-4B-Instruct-2507 model (Unsloth quantization) is Apache 2.0. llama.cpp is MIT, and SPIRV-Headers is MIT/Apache 2.0. The Inter and Literata fonts are SIL OFL 1.1. Full details, the model hash, and links are in [THIRD-PARTY.md](THIRD-PARTY.md).

Pulsar is an independent project and is not affiliated with Apache Pulsar.

## Contributing

Bug reports, fixes, and documentation improvements are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for build and contribution guidelines.

## Support Pulsar

Pulsar is a free, independent project. If it saves you time, you can support its development on DonationAlerts:

[![Support Pulsar on DonationAlerts](https://img.shields.io/badge/Support%20Pulsar-DonationAlerts-FF6B35?style=for-the-badge&labelColor=1f2328)](https://www.donationalerts.com/r/zenixx5678)

Donations are optional and do not unlock features or change the license.

## Roadmap

- **Pulsar-Scout** — the training scaffold and baseline are ready; it needs a dataset of real questions instead of synthetic templates.
- **LoRA for Qwen3-4B** — session export and the QLoRA script are ready; training needs a GPU with enough VRAM.
- **More search adapters** and an in-house crawler with offline ranking.
