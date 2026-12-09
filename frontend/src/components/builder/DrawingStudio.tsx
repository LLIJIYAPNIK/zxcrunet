"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";

import type { MediaRef } from "@/blocks/schemas";
import { Button } from "@/components/ui/Button";
import { parseResponse } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type DrawTool = "chalk" | "pen" | "eraser";
type UploadResult = { id: string; url: string; width: number | null; height: number | null };

const SWATCHES = [
  "#ffe2e3",
  "#ffffff",
  "#ebc1c2",
  "#ffa45c",
  "#e8cfa0",
  "#b8d3f8",
  "#82f5b2",
  "#d48cff",
  "#e63946",
  "#14131a",
] as const;

/**
 * Interactive canvas drawing modal (chalk with glow, smooth brush, eraser, undo).
 * Auto-crops empty margins and uploads a transparent PNG to `/api/media`.
 */
export function DrawingStudio({
  open,
  title = "Студия рисования",
  onClose,
  onSave,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  onSave: (media: MediaRef) => void;
}) {
  if (!open) return null;
  return <DrawingStudioDialog title={title} onClose={onClose} onSave={onSave} />;
}

function DrawingStudioDialog({
  title,
  onClose,
  onSave,
}: {
  title: string;
  onClose: () => void;
  onSave: (media: MediaRef) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [tool, setTool] = useState<DrawTool>("chalk");
  const [color, setColor] = useState("#ffe2e3");
  const [size, setSize] = useState(7);
  const [glow, setGlow] = useState(12);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  const clearCanvas = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    historyRef.current = [];
    setCanUndo(false);
  }, []);

  const coords = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * c.width) / rect.width,
      y: ((e.clientY - rect.top) * c.height) / rect.height,
    };
  };

  const pushSnapshot = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, c.width, c.height));
    if (historyRef.current.length > 25) historyRef.current.shift();
    setCanUndo(true);
  };

  const undo = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !historyRef.current.length) return;
    const prev = historyRef.current.pop()!;
    ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 0);
  };

  const startDraw = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pushSnapshot();
    drawingRef.current = true;
    const pt = coords(e);
    lastRef.current = pt;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = size;
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000000";
      ctx.shadowBlur = 0;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = tool === "chalk" ? glow : 0;
    }
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === "eraser" ? "#000000" : color;
    ctx.fill();
    ctx.restore();
  };

  const moveDraw = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastRef.current) return;
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const pt = coords(e);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = size;
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000000";
      ctx.shadowBlur = 0;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = tool === "chalk" ? glow : 0;
    }
    ctx.beginPath();
    ctx.moveTo(lastRef.current.x, lastRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastRef.current = pt;
  };

  const endDraw = () => {
    drawingRef.current = false;
    lastRef.current = null;
  };

  const applyDrawing = async () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;

    const { width, height } = c;
    const data = ctx.getImageData(0, 0, width, height).data;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      setError("Сначала нарисуйте что-нибудь на холсте.");
      return;
    }

    const pad = 20;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(width - sx, maxX - minX + pad * 2);
    const sh = Math.min(height - sy, maxY - minY + pad * 2);

    const out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    out.getContext("2d")!.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);

    setBusy(true);
    setError(null);
    try {
      const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("blob");
      const form = new FormData();
      form.append("file", new File([blob], "drawing.png", { type: "image/png" }));
      form.append("purpose", "image");
      const response = await fetch("/api/media", {
        method: "POST",
        body: form,
        credentials: "same-origin",
      });
      const result = await parseResponse<UploadResult>(response);
      if (result.ok) {
        const { id, url, width: w, height: h } = result.data;
        onSave({ id, url, width: w, height: h });
        onClose();
      } else {
        setError("Не удалось сохранить рисунок.");
      }
    } catch {
      setError("Ошибка сети при сохранении рисунка.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-line-2 bg-surface p-5 text-ink shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-medium">{title}</h3>
            <p className="text-xs text-muted">
              Рисуйте мышкой, трекпадом или пальцем. Пустые поля обрежутся автоматически.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Закрыть
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-bg p-3">
          <div className="flex rounded-md border border-line-2 bg-surface p-0.5 text-xs">
            {(
              [
                ["chalk", "Мел (свечение)"],
                ["pen", "Кисть"],
                ["eraser", "Ластик"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTool(id)}
                className={cn(
                  "rounded px-2.5 py-1.5 font-medium transition-colors",
                  tool === id ? "bg-accent text-accent-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-2">
            Толщина
            <input
              type="range"
              min={2}
              max={32}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-20 accent-accent"
            />
          </label>

          {tool === "chalk" && (
            <label className="flex items-center gap-2 text-xs text-ink-2">
              Свечение
              <input
                type="range"
                min={0}
                max={28}
                value={glow}
                onChange={(e) => setGlow(Number(e.target.value))}
                className="w-20 accent-accent"
              />
            </label>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Цвет ${hex}`}
                onClick={() => setColor(hex)}
                className={cn(
                  "size-5.5 rounded-full border",
                  color === hex ? "border-accent ring-2 ring-accent/60" : "border-white/25",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Свой цвет кисти"
              className="size-6 cursor-pointer rounded border border-line-2 bg-transparent"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-line-2 bg-[#0b0a10] bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:18px_18px]">
          <canvas
            ref={canvasRef}
            width={760}
            height={360}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerCancel={endDraw}
            className="block h-[280px] w-full cursor-crosshair touch-none sm:h-[340px]"
          />
        </div>

        {error && <p className="text-sm text-[#ffb3b3]">{error}</p>}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" disabled={!canUndo} onClick={undo}>
              Отменить
            </Button>
            <Button size="sm" variant="secondary" onClick={clearCanvas}>
              Очистить
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button size="sm" disabled={busy} onClick={() => void applyDrawing()}>
              {busy ? "Сохраняем…" : "Применить рисунок"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
