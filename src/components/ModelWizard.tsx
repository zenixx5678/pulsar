import { AlertTriangle, Download, ShieldCheck, Square, X } from "lucide-react";
import { formatBytes } from "../lib/api";
import { useStore } from "../lib/store";

export function ModelWizard() {
  const status = useStore((s) => s.modelStatus);
  const dismissed = useStore((s) => s.modelWizardDismissed);
  const busy = useStore((s) => s.modelBusy);
  const progress = useStore((s) => s.modelProgress);
  const error = useStore((s) => s.modelError);
  const downloadModel = useStore((s) => s.downloadModel);
  const cancelModelDownload = useStore((s) => s.cancelModelDownload);
  const dismissModelWizard = useStore((s) => s.dismissModelWizard);

  if (!status || status.present || dismissed) return null;

  const downloaded = progress?.downloaded ?? 0;
  const total = progress?.total ?? null;
  const percent = total && total > 0 ? Math.min(100, Math.round((downloaded / total) * 100)) : null;
  const verifying = progress?.phase === "verify";

  return (
    <div className="modal-layer">
      <div
        className="settings-dialog model-wizard"
        role="dialog"
        aria-modal="true"
        aria-label="Загрузка модели"
      >
        <header className="dialog-head">
          <div>
            <h2>Нужна языковая модель</h2>
            <p>Локальный движок не может начать работу без файла модели</p>
          </div>
          {!busy && (
            <button className="icon-btn" onClick={dismissModelWizard} aria-label="Закрыть">
              <X size={17} />
            </button>
          )}
        </header>

        <div className="dialog-body">
          <p className="model-lead">
            Pulsar скачает <strong>{status.filename}</strong> (~2,4 ГБ) напрямую с Hugging Face,
            проверит SHA256 и сам подключит её к движку. Докачка после обрыва поддерживается.
          </p>
          <p className="model-hash">
            <ShieldCheck size={14} />
            <span>
              SHA256: <code>{status.expected_sha256.slice(0, 16)}…</code>
            </span>
          </p>

          {(busy || progress) && (
            <div className="model-progress" aria-live="polite">
              <div className="model-progress-head">
                <span>{verifying ? "Проверяю контрольную сумму…" : "Скачиваю модель…"}</span>
                <span>{percent !== null ? `${percent}%` : formatBytes(downloaded)}</span>
              </div>
              <div
                className="model-progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent ?? undefined}
              >
                <span
                  className="model-progress-fill"
                  style={{ width: `${verifying ? 100 : (percent ?? 6)}%` }}
                />
              </div>
              <div className="model-progress-foot">
                {formatBytes(downloaded)}
                {total ? ` из ${formatBytes(total)}` : ""}
              </div>
            </div>
          )}

          {error && (
            <div className="msg-error">
              <AlertTriangle size={16} />
              <div>
                <strong>Не удалось скачать модель</strong>
                <p>{error}</p>
              </div>
            </div>
          )}
        </div>

        <footer className="dialog-foot">
          {busy ? (
            <button className="btn" onClick={cancelModelDownload}>
              <Square size={12} /> Остановить
            </button>
          ) : (
            <>
              <button className="btn" onClick={dismissModelWizard}>
                Позже
              </button>
              <button className="btn primary" onClick={downloadModel}>
                <Download size={14} /> {error ? "Попробовать снова" : "Скачать модель"}
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
