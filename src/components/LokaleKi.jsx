import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { lokalStatus, aufStatus, ladeSatzModell, webgpuDa, istHandy, ladeLlm, llmStatus } from '../local-ai.js';

// Einstellungen für den lokalen Antwort-Abgleich (alles bleibt auf dem Gerät)
export function LokaleKiEinstellung({ ctx }) {
  const s = ctx.data.settings;
  const [st, setSt] = useState({ ...lokalStatus });
  const [ls, setLs] = useState({ ...llmStatus });
  useEffect(() => aufStatus(setSt), []);
  const pc = webgpuDa() && !istHandy();
  return (
    <div className="lokale-ki">
      <b>Antworten lokal prüfen</b>
      <small className="muted">Freitext-Antworten werden auf deinem Gerät mit der Musterlösung verglichen. Nichts geht an einen Server. Schlüsselwörter gehen immer sofort.</small>
      <label className="check">
        <input
          type="checkbox"
          id="set-lokal-modell"
          checked={!!s.lokaleKi}
          onChange={(e) => {
            ctx.store.putSettings({ lokaleKi: e.target.checked });
            if (e.target.checked) ladeSatzModell().catch(() => {});
          }}
        />
        <span>Bedeutung vergleichen mit kleinem Sprachmodell (einmal ca. 120 MB, danach gespeichert)</span>
      </label>
      {s.lokaleKi && st.modell === 'laedt' && (
        <p className="muted">
          <Loader2 className="spin" size={15} /> Modell wird geladen … {Math.round(st.fortschritt * 100)} %
        </p>
      )}
      {s.lokaleKi && st.modell === 'bereit' && <p className="okmsg">Modell bereit.</p>}
      {s.lokaleKi && st.modell === 'fehler' && <p className="error">{st.fehler}</p>}
      {pc && (
        <label className="check">
          <input
            type="checkbox"
            id="set-lokal-llm"
            checked={!!s.lokalesLlm}
            onChange={(e) => {
              ctx.store.putSettings({ lokalesLlm: e.target.checked });
              if (e.target.checked) ladeLlm(setLs).catch(() => {});
            }}
          />
          <span>Feedback-Texte vom Mini-LLM (Qwen2.5 1.5B, ca. 1 GB Download, braucht etwa 2 GB Grafikspeicher, nur am PC)</span>
        </label>
      )}
      {pc && s.lokalesLlm && ls.modell === 'laedt' && (
        <p className="muted">
          <Loader2 className="spin" size={15} /> {Math.round(ls.fortschritt * 100)} % {ls.text}
        </p>
      )}
      {pc && s.lokalesLlm && ls.modell === 'fehler' && <p className="error">Mini-LLM ging nicht: {ls.fehler}</p>}
    </div>
  );
}
