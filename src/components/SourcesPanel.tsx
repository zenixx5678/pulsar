import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, ExternalLink, X } from "lucide-react";
import { api } from "../lib/api";
import { useStore } from "../lib/store";
import { pluralRu, relativeTime } from "../lib/utils";
import { useActiveMessages } from "../lib/useMessages";
import type { PageView, Source } from "../lib/types";

const ADAPTER: Record<string, string> = {
  duckduckgo: "DuckDuckGo",
  bing: "Bing",
  wikipedia: "Wikipedia",
  news: "Bing News",
  mojeek: "Mojeek",
  searx: "SearXNG",
  index: "Локальный индекс",
  direct: "Прямой источник",
};

function highlighted(text: string, needle: string) {
  const clean = needle.replace(/\s+/g, " ").trim();
  if (clean.length < 12) return text;
  const at = text.toLowerCase().indexOf(clean.toLowerCase());
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="reader-mark">{text.slice(at, at + clean.length)}</mark>
      {text.slice(at + clean.length)}
    </>
  );
}

export function SourcesPanel() {
  const messages = useActiveMessages();
  const generating = useStore((s) => s.generating);
  const liveSources = useStore((s) => s.liveSources);
  const setSourcesOpen = useStore((s) => s.setSourcesOpen);
  const setView = useStore((s) => s.setView);
  const showToast = useStore((s) => s.showToast);
  const [focused, setFocused] = useState<number | null>(null);
  const [reader, setReader] = useState<{ source: Source; page: PageView } | null>(null);
  const [loadingUrl, setLoadingUrl] = useState<string | null>(null);
  const refs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const sources: Source[] = generating ? liveSources : lastAssistant?.meta?.sources ?? [];

  useEffect(() => {
    const handler = (e: Event) => {
      const index = (e as CustomEvent<number>).detail;
      setReader(null);
      setFocused(index);
      window.setTimeout(() => {
        refs.current.get(index)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
      window.setTimeout(() => setFocused((f) => (f === index ? null : f)), 1900);
    };
    window.addEventListener("pulsar:cite", handler);
    return () => window.removeEventListener("pulsar:cite", handler);
  }, []);

  const openSource = async (source: Source) => {
    if (loadingUrl) return;
    setLoadingUrl(source.url);
    try {
      const page = await api.readSource(source.url);
      setReader({ source, page });
    } catch {
      // Not in the local library (or an older session): fall back to the browser.
      try {
        showToast("Страница не сохранена в библиотеке — открываю оригинал", "info");
        await api.openUrl(source.url);
      } catch (error) {
        showToast(String(error), "error");
      }
    } finally {
      setLoadingUrl(null);
    }
  };

  if (reader) {
    const { source, page } = reader;
    return (
      <aside className="sources-panel reader-panel" aria-label="Читалка источника">
        <header className="sources-head reader-head">
          <button
            className="icon-btn"
            onClick={() => setReader(null)}
            aria-label="Назад к источникам"
            title="К списку источников"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="reader-headtext">
            <h2>{page.title || source.title}</h2>
            <p>
              {page.domain} · сохранено {relativeTime(page.fetched_at)}
            </p>
          </div>
          <div className="reader-head-actions">
            <button
              className="icon-btn"
              onClick={() => api.openUrl(source.url).catch((e) => showToast(String(e), "error"))}
              aria-label="Открыть оригинал в браузере"
              title="Открыть оригинал"
            >
              <ExternalLink size={15} />
            </button>
            <button
              className="icon-btn"
              onClick={() => setSourcesOpen(false)}
              aria-label="Закрыть источники"
            >
              <X size={16} />
            </button>
          </div>
        </header>
        <div className="reader-body">
          {highlighted(page.text, source.snippet || page.snippet)}
        </div>
        <footer className="sources-foot">
          <p>
            Сохранённая копия страницы из локальной библиотеки. Подсвечен фрагмент, по которому
            источник отобран.
          </p>
          <button
            className="text-action"
            onClick={() => {
              setReader(null);
              setView("library");
              setSourcesOpen(false);
            }}
          >
            <BookOpen size={13} />
            Открыть библиотеку
          </button>
        </footer>
      </aside>
    );
  }

  return (
    <aside className="sources-panel" aria-label="Источники">
      <header className="sources-head">
        <div>
          <h2>Источники</h2>
          <p>
            {generating
              ? "читаю по мере поступления"
              : `${sources.length} ${pluralRu(sources.length, "страница", "страницы", "страниц")} для этого ответа`}
          </p>
        </div>
        <button className="icon-btn" onClick={() => setSourcesOpen(false)} aria-label="Закрыть источники">
          <X size={16} />
        </button>
      </header>

      <div className="sources-list">
        {sources.length === 0 && (
          <div className="sources-empty">
            <p>Здесь появятся страницы, которые Pulsar прочитает, чтобы ответить.</p>
            <span>Каждая ссылка в ответе ведёт к своему источнику.</span>
          </div>
        )}
        {sources.map((s) => (
          <button
            key={`${s.id}-${s.index}`}
            ref={(el) => {
              if (el) refs.current.set(s.index, el);
            }}
            className={`source-item${focused === s.index ? " is-focused" : ""}${loadingUrl === s.url ? " is-loading" : ""}`}
            onClick={() => openSource(s)}
            title="Открыть сохранённый текст"
          >
            <span className="source-index">{s.index}</span>
            <span className="source-content">
              <span className="source-topline">
                <span className="source-domain">{s.domain}</span>
                {s.adapter && <span className="source-adapter">{ADAPTER[s.adapter] ?? s.adapter}</span>}
              </span>
              <span className="source-title">{s.title}</span>
              <span className="source-snippet">{s.snippet}</span>
              <span className="source-foot">
                {s.published ? (
                  <span>{s.published}</span>
                ) : (
                  <span>читается из библиотеки</span>
                )}
                {loadingUrl === s.url ? (
                  <span className="source-loading">открываю…</span>
                ) : (
                  <BookOpen size={12} className="source-open" />
                )}
              </span>
            </span>
          </button>
        ))}
      </div>

      <footer className="sources-foot">
        <p>Прочитанные страницы остаются в локальном индексе.</p>
        <button
          className="text-action"
          onClick={() => {
            setView("library");
            setSourcesOpen(false);
          }}
        >
          <BookOpen size={13} />
          Открыть библиотеку
        </button>
      </footer>
    </aside>
  );
}
