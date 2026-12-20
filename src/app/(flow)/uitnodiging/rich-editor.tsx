"use client";

import { useEffect, useId, useRef, useState } from "react";
import { parseRich } from "@/components/invitation/rich-text";

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Opgeslagen tekst (**vet**, *schuin*) naar HTML voor de editor. */
function toHtml(value: string): string {
  let html = parseRich(value)
    .map((s) => {
      let h = esc(s.text).replace(/\n/g, "<br>");
      if (s.italic) h = `<em>${h}</em>`;
      if (s.bold) h = `<strong>${h}</strong>`;
      return h;
    })
    .join("");
  // Een laatste lege regel heeft een extra <br> nodig om zichtbaar te zijn.
  if (value.endsWith("\n")) html += "<br>";
  return html;
}

/** De inhoud van de editor terug naar de opgeslagen tekst. Spaties aan de randen komen buiten de sterretjes. */
function serialize(root: HTMLElement): string {
  const runs: { t: string; b: boolean; i: boolean }[] = [];
  const push = (t: string, b: boolean, i: boolean) => {
    if (!t) return;
    const last = runs[runs.length - 1];
    if (last && last.b === b && last.i === i) last.t += t;
    else runs.push({ t, b, i });
  };
  const text = () => runs.map((r) => r.t).join("");

  const walk = (node: Node, b: boolean, i: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      push((node.nodeValue ?? "").replace(/\u00a0/g, " ").replace(/[\r\n]/g, ""), b, i);
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName;
    if (tag === "BR") return push("\n", false, false);
    const block = tag === "DIV" || tag === "P";
    if (block && text() !== "" && !text().endsWith("\n")) push("\n", false, false);
    const bold = b || tag === "B" || tag === "STRONG" || /^(bold|[6-9]00)$/.test(node.style.fontWeight);
    const italic = i || tag === "I" || tag === "EM" || node.style.fontStyle === "italic";
    node.childNodes.forEach((c) => walk(c, bold, italic));
  };
  root.childNodes.forEach((c) => walk(c, false, false));

  const wrap = (piece: string, b: boolean, i: boolean) => {
    if (!b && !i) return piece;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(piece)!;
    if (!m[2]) return piece;
    const mark = b && i ? "***" : b ? "**" : "*";
    return `${m[1]}${mark}${m[2]}${mark}${m[3]}`;
  };
  let out = runs.map((r) => r.t.split("\n").map((p) => wrap(p, r.b, r.i)).join("\n")).join("");
  // Chrome zet een extra <br> achteraan om een lege laatste regel te tonen.
  if (root.lastChild instanceof HTMLElement && root.lastChild.tagName === "BR" && out.endsWith("\n")) out = out.slice(0, -1);
  return out;
}

/** Tekstvak waarin vet en schuin direct zichtbaar zijn. De tekst wordt opgeslagen als **vet** en *schuin*. */
export function RichEditor({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [state, setState] = useState({ bold: false, italic: false });

  // Zet de inhoud alleen opnieuw als de tekst van buiten verandert (ander blok, andere uitnodiging); anders springt de cursor.
  useEffect(() => {
    const el = ref.current;
    if (el && serialize(el) !== value) el.innerHTML = toHtml(value);
  }, [value]);

  // Houd de knoppen in de pas met de opmaak op de plek van de cursor.
  useEffect(() => {
    const update = () => {
      const el = ref.current;
      const sel = document.getSelection();
      if (!el || !sel || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
      setState({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic") });
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  function emit() {
    const el = ref.current;
    if (!el) return;
    const next = serialize(el);
    if (next !== value) onChange(next);
  }

  function format(cmd: "bold" | "italic") {
    ref.current?.focus();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(cmd);
    emit();
    setState({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic") });
  }

  const btn = (on: boolean) =>
    `grid size-8 place-items-center rounded-lg border text-sm transition ${
      on ? "border-forest bg-forest text-paper" : "border-line bg-paper hover:bg-cream"
    }`;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span id={labelId} className="text-sm font-medium">
          {label}
        </span>
        <span className="flex items-center gap-1">
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("bold")} aria-pressed={state.bold} aria-label="Vet" title="Vet (Ctrl+B)" className={`${btn(state.bold)} font-bold`}>
            B
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("italic")} aria-pressed={state.italic} aria-label="Schuin" title="Schuin (Ctrl+I)" className={`${btn(state.italic)} font-serif italic`}>
            I
          </button>
        </span>
      </div>
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={labelId}
        contentEditable
        suppressContentEditableWarning
        spellCheck
        onInput={emit}
        onBlur={emit}
        onKeyDown={(e) => {
          // Een nieuwe regel altijd als <br>, zodat de opgeslagen tekst gewone regeleinden houdt.
          if (e.key === "Enter") {
            e.preventDefault();
            document.execCommand("insertLineBreak");
            emit();
          }
        }}
        onPaste={(e) => {
          // Plakken als gewone tekst, zonder opmaak of HTML van elders.
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
          emit();
        }}
        style={{ minHeight: `${rows * 1.6 + 1.7}rem` }}
        className="field resize-y overflow-auto leading-[1.6] whitespace-pre-wrap [&_em]:italic [&_strong]:font-bold"
      />
    </div>
  );
}
