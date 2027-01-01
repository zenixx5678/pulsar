import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { api } from "../lib/api";
import { useStore } from "../lib/store";
import type { Session } from "../lib/types";
import { groupSessions, pluralRu, relativeTime } from "../lib/utils";

function EngineBadge() {
  const engine = useStore((s) => s.engine);
  const setSettingsOpen = useStore((s) => s.setSettingsOpen);
  const state = engine?.state ?? "stopped";
  const label =
    state === "ready"
      ? "Движок готов"
      : state === "starting"
        ? "Запускаю движок"
        : state === "stopping"
          ? "Останавливаю"
          : state === "error"
            ? "Ошибка движка"
            : "Движок остановлен";
  const detail =
    state === "ready"
      ? engine?.ngl
        ? engine.ngl >= 99
          ? `все слои · ${((engine.ctx ?? 0) / 1024) | 0}K`
          : `${engine.ngl} ${pluralRu(engine.ngl, "слой", "слоя", "слоёв")} · ${((engine.ctx ?? 0) / 1024) | 0}K`
        : "слои не заданы"
      : state === "starting"
        ? "загрузка модели…"
        : engine?.message?.slice(0, 46) || "нажмите, чтобы настроить";

  return (
    <button className={`engine-badge state-${state}`} onClick={() => setSettingsOpen(true)}>
      <span className={`status-dot${state === "starting" ? " pulsing" : ""}`} />
      <span className="engine-badge-text">
        <span className="engine-badge-title">{label}</span>
        <span className="engine-badge-detail">{detail}</span>
      </span>
      <ChevronRight size={14} className="engine-badge-arrow" />
    </button>
  );
}

export function Sidebar() {
  const sessions = useStore((s) => s.sessions);
  const activeId = useStore((s) => s.activeId);
  const view = useStore((s) => s.view);
  const mobileSidebar = useStore((s) => s.mobileSidebar);
  const setMobileSidebar = useStore((s) => s.setMobileSidebar);
  const newSession = useStore((s) => s.newSession);
  const openSession = useStore((s) => s.openSession);
  const deleteSession = useStore((s) => s.deleteSession);
  const renameSession = useStore((s) => s.renameSession);
  const pinSession = useStore((s) => s.pinSession);
  const setView = useStore((s) => s.setView);
  const setSettingsOpen = useStore((s) => s.setSettingsOpen);
  const loadLibrary = useStore((s) => s.loadLibrary);

  const [hovered, setHovered] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Session[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const cancelEditRef = useRef(false);

  function startEdit(session: Session) {
    cancelEditRef.current = false;
    setEditingId(session.id);
    setDraft(session.title);
  }

  function commitEdit() {
    if (cancelEditRef.current) {
      cancelEditRef.current = false;
      return;
    }
    const id = editingId;
    if (!id) return;
    const next = draft.trim();
    const current = sessions.find((s) => s.id === id);
    setEditingId(null);
    setDraft("");
    if (next && current && next !== current.title) renameSession(id, next);
  }

  useEffect(() => {
    const focus = () => {
      searchRef.current?.focus();
      searchRef.current?.select();
    };
    window.addEventListener("pulsar:focus-search", focus);
    return () => window.removeEventListener("pulsar:focus-search", focus);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .searchSessions(q)
        .then((found) => {
          if (!cancelled) {
            setResults(found);
            setSearching(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setResults([]);
            setSearching(false);
          }
        });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, sessions]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2" && activeId && !editingId) {
        const session = sessions.find((s) => s.id === activeId);
        if (session) {
          e.preventDefault();
          startEdit(session);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const trimming = query.trim().length > 0;
  const groups = groupSessions(results ?? sessions);
  const showSearching = trimming && (searching || results === null);

  return (
    <>
      {mobileSidebar && <div className="sidebar-scrim" onClick={() => setMobileSidebar(false)} />}
      <aside className={`sidebar${mobileSidebar ? " is-open" : ""}`}>
        <div className="sidebar-top">
          <button
            className="icon-btn sidebar-close"
            aria-label="Закрыть меню"
            onClick={() => setMobileSidebar(false)}
          >
            <X size={16} />
          </button>
        </div>

        <button
          className="new-session"
          onClick={() => {
            newSession();
          }}
          title="Новый запрос (Ctrl+N)"
        >
          <Plus size={16} />
          <span>Новый запрос</span>
          <kbd>Ctrl N</kbd>
        </button>

        <div className="history-search">
          <Search size={14} />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                setQuery("");
                searchRef.current?.blur();
              }
            }}
            placeholder="Поиск по истории"
            aria-label="Поиск по истории"
          />
          {trimming ? (
            <button
              className="history-search-clear"
              aria-label="Очистить поиск"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
            >
              <X size={12} />
            </button>
          ) : (
            <kbd>Ctrl P</kbd>
          )}
        </div>

        <nav className="sidebar-nav">
          <button className="nav-row" onClick={() => setView("chat")}>
            <Zap size={16} />
            <span>Поиск и ответы</span>
          </button>
          <button
            className={`nav-row${view === "library" ? " is-active" : ""}`}
            onClick={() => {
              setView("library");
              loadLibrary();
            }}
          >
            <BookOpen size={16} />
            <span>Библиотека</span>
          </button>
        </nav>

        <div className="sidebar-scroll">
          {showSearching && <p className="sidebar-empty">Ищу по истории…</p>}
          {!showSearching && trimming && groups.length === 0 && (
            <p className="sidebar-empty">Ничего не найдено по «{query.trim()}».</p>
          )}
          {!showSearching && !trimming && groups.length === 0 && (
            <p className="sidebar-empty">История появится после первого запроса.</p>
          )}
          {!showSearching &&
            groups.map((group) => (
              <section key={group.label} className="session-group">
                <h2 className="group-label">{group.label}</h2>
                {group.items.map((s) => (
                  <div
                    key={s.id}
                    className={`session-row${activeId === s.id && view === "chat" ? " is-active" : ""}`}
                    onMouseEnter={() => setHovered(s.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {editingId === s.id ? (
                      <div className="session-main is-editing">
                        <input
                          className="session-rename"
                          value={draft}
                          autoFocus
                          maxLength={120}
                          aria-label="Название сессии"
                          onChange={(e) => setDraft(e.target.value)}
                          onFocus={(e) => e.target.select()}
                          onBlur={commitEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commitEdit();
                            } else if (e.key === "Escape") {
                              e.preventDefault();
                              e.stopPropagation();
                              cancelEditRef.current = true;
                              setEditingId(null);
                              setDraft("");
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <button
                        className="session-main"
                        onClick={() => openSession(s.id)}
                        onDoubleClick={() => startEdit(s)}
                        title={s.title}
                      >
                        <span className="session-title">{s.title}</span>
                        <span className="session-time">{relativeTime(s.updated_at)}</span>
                      </button>
                    )}
                    {editingId !== s.id &&
                      (hovered === s.id || activeId === s.id || s.pinned) && (
                        <div className="session-actions">
                          <button
                            className={`session-action${s.pinned ? " is-pinned" : ""}`}
                            aria-label={s.pinned ? "Открепить сессию" : "Закрепить сессию"}
                            title={s.pinned ? "Открепить" : "Закрепить"}
                            onClick={(e) => {
                              e.stopPropagation();
                              pinSession(s.id, !s.pinned);
                            }}
                          >
                            {s.pinned ? <PinOff size={13} /> : <Pin size={13} />}
                          </button>
                          <button
                            className="session-action"
                            aria-label="Переименовать сессию"
                            title="Переименовать (F2)"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEdit(s);
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            className="session-action danger"
                            aria-label="Удалить сессию"
                            title="Удалить"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Удалить «${s.title}»?`)) deleteSession(s.id);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                  </div>
                ))}
              </section>
            ))}
        </div>

        <div className="sidebar-bottom">
          <button className="nav-row" onClick={() => setSettingsOpen(true)}>
            <Settings size={16} />
            <span>Настройки</span>
          </button>
          <EngineBadge />
        </div>
      </aside>
    </>
  );
}
