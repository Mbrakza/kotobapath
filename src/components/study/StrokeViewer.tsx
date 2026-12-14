import { useEffect, useRef, useState } from 'react';
import { Eraser, Pencil, Play, RotateCcw } from 'lucide-react';

interface StrokeViewerProps {
  char: string;
  strokes: string[];
  allowCanvas?: boolean;
  onCanvasDone?: (mastered: boolean) => void;
}

export function StrokeViewer({
  char,
  strokes,
  allowCanvas = true,
  onCanvasDone,
}: StrokeViewerProps) {
  const [tab, setTab] = useState<'guide' | 'canvas'>('guide');
  const [activeStep, setActiveStep] = useState<number>(strokes.length);
  const [isAnimating, setIsAnimating] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [showTemplate, setShowTemplate] = useState(true);

  useEffect(() => {
    setActiveStep(strokes.length);
    setIsAnimating(false);
    clearCanvas();
  }, [char, strokes.length]);

  useEffect(() => {
    if (!isAnimating) return;
    if (activeStep >= strokes.length) {
      setIsAnimating(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStep((s) => s + 1);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isAnimating, activeStep, strokes.length]);

  const startAnimation = () => {
    setActiveStep(1);
    setIsAnimating(true);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const getStrokeStartPoint = (d: string): { x: number; y: number } => {
    const match = d.match(/M\s+([\d.]+)\s+([\d.]+)/);
    if (!match) return { x: 20, y: 20 };
    return { x: Number(match[1]), y: Number(match[2]) };
  };

  return (
    <div>
      {allowCanvas && (
        <div className="mb-3 inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('guide')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'guide' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Urutan Goresan
          </button>
          <button
            type="button"
            onClick={() => setTab('canvas')}
            className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'canvas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pencil className="h-3 w-3" />
            <span>Kanvas Tulis</span>
          </button>
        </div>
      )}

      {tab === 'guide' ? (
        <div>
          <div className="relative mx-auto aspect-square w-full max-w-[220px] rounded-xl border border-slate-200 bg-slate-50">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {/* Crosshair guide */}
              <line x1="50" y1="0" x2="50" y2="100" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />

              {/* Ghost reference glyph */}
              <text
                x="50"
                y="62"
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-jp select-none"
                fontSize="66"
                fill="#e2e8f0"
              >
                {char}
              </text>

              {/* Stroke paths */}
              {strokes.map((d, idx) => {
                const visible = idx < activeStep;
                const isLatest = idx === activeStep - 1 && isAnimating;
                const start = getStrokeStartPoint(d);
                return (
                  <g key={idx} opacity={visible ? 1 : 0.15}>
                    <path
                      d={d}
                      fill="none"
                      stroke={isLatest ? '#4f46e5' : '#0f172a'}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={start.x}
                      cy={start.y}
                      r="6"
                      fill={isLatest ? '#4f46e5' : '#334155'}
                    />
                    <text
                      x={start.x}
                      y={start.y + 0.5}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="7"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500 tabular-nums">
              {strokes.length} goresan dasar
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={startAnimation}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Play className="h-3 w-3" />
                <span>Putar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAnimating(false);
                  setActiveStep(strokes.length);
                }}
                aria-label="Tampilkan semua goresan"
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-xl border border-slate-300 bg-white">
            {/* Crosshair & optional watermark template */}
            <svg
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <line x1="50" y1="0" x2="50" y2="100" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
              {showTemplate && (
                <text
                  x="50"
                  y="60"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-jp select-none"
                  fontSize="66"
                  fill="#e2e8f0"
                >
                  {char}
                </text>
              )}
            </svg>
            <canvas
              ref={canvasRef}
              width={240}
              height={240}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative z-10 h-full w-full touch-none cursor-crosshair"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowTemplate((v) => !v)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              {showTemplate ? 'Sembunyikan Panduan' : 'Tampilkan Panduan'}
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Eraser className="h-3 w-3" />
              <span>Hapus</span>
            </button>
          </div>

          {onCanvasDone && hasDrawn && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  clearCanvas();
                  onCanvasDone(false);
                }}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
              >
                Perlu Ulang
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCanvas();
                  onCanvasDone(true);
                }}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                Sudah Tepat
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
