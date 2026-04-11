
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { 
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize, Download, ExternalLink,
  Loader2, AlertCircle, FileText, Bookmark, BookmarkCheck, Layout, PlusCircle,
  PenTool, Highlighter, Pencil, MousePointer2, Eraser, RotateCcw, RotateCw,
  Save, Share2, FilePlus, Layers, Trash2, CheckSquare, Square, XCircle
} from 'lucide-react';

// Using esm.sh for libraries
import * as pdfjs from 'https://esm.sh/pdfjs-dist@4.0.379';
import { PDFDocument, rgb } from 'https://esm.sh/pdf-lib@1.17.1';

pdfjs.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.mjs`;

interface Annotation {
  type: 'pen' | 'marker' | 'pencil';
  color: string;
  points: { x: number; y: number }[];
  width: number;
}

interface PageData {
  id: string;
  type: 'pdf' | 'blank';
  originalPageIndex?: number;
}

interface PdfViewerProps {
  url: string;
  name: string;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ url, name }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // PDF State
  const [pdf, setPdf] = useState<any>(null);
  const [pages, setPages] = useState<PageData[]>([]);
  const [scale, setScale] = useState(1.2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI State
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set());
  const [activeTool, setActiveTool] = useState<'none' | 'pen' | 'marker' | 'pencil' | 'laser'>('none');
  const [color, setColor] = useState('#3b82f6');
  const [showSidebar, setShowSidebar] = useState(false);
  
  // Annotation State
  const [annotations, setAnnotations] = useState<Record<string, Annotation[]>>({});
  const [history, setHistory] = useState<Record<string, Annotation[][]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, Annotation[][]>>({});
  const [laserPoints, setLaserPoints] = useState<{ x: number, y: number, id: string }[]>([]);

  // Load PDF initially
  const loadPdf = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const loadingTask = pdfjs.getDocument(url);
      const pdfDoc = await loadingTask.promise;
      setPdf(pdfDoc);
      
      const initialPages: PageData[] = [];
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        initialPages.push({ id: `pdf-${i}`, type: 'pdf', originalPageIndex: i });
      }
      setPages(initialPages);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      setError('Failed to load document. It might be blocked by CORS or the link is broken.');
    }
  }, [url]);

  useEffect(() => { loadPdf(); }, [loadPdf]);

  // Page Insertion
  const insertBlankPage = (index: number) => {
    const newPages = [...pages];
    newPages.splice(index + 1, 0, { id: `blank-${Date.now()}`, type: 'blank' });
    setPages(newPages);
  };

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePageSelection = (id: string) => {
    setSelectedPages(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Laser Pointer fading effect
  useEffect(() => {
    if (laserPoints.length > 0) {
      const timer = setTimeout(() => {
        setLaserPoints(prev => prev.slice(1));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [laserPoints]);

  // Drawing Handlers
  const handleDraw = (pageId: string, newAnnotations: Annotation[]) => {
    setAnnotations(prev => {
      const current = prev[pageId] || [];
      // Push current to history before update
      setHistory(h => ({ ...h, [pageId]: [...(h[pageId] || []), current] }));
      setRedoStack(r => ({ ...r, [pageId]: [] })); // Clear redo on new action
      return { ...prev, [pageId]: newAnnotations };
    });
  };

  const undo = (pageId: string) => {
    const pageHistory = history[pageId] || [];
    if (pageHistory.length === 0) return;
    
    const lastState = pageHistory[pageHistory.length - 1];
    setRedoStack(r => ({ ...r, [pageId]: [...(r[pageId] || []), annotations[pageId] || []] }));
    setHistory(h => ({ ...h, [pageId]: pageHistory.slice(0, -1) }));
    setAnnotations(prev => ({ ...prev, [pageId]: lastState }));
  };

  // Export Logic
  const exportPdf = async (asNew: boolean = true) => {
    try {
      const existingPdfBytes = await fetch(url).then(res => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const newPdfDoc = await PDFDocument.create();

      // Only process selected pages, or all if none selected
      const pagesToProcess = selectedPages.size > 0 
        ? pages.filter(p => selectedPages.has(p.id))
        : pages;

      for (const pageData of pagesToProcess) {
        let page;
        if (pageData.type === 'pdf' && pageData.originalPageIndex) {
          const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageData.originalPageIndex - 1]);
          page = newPdfDoc.addPage(copiedPage);
        } else {
          page = newPdfDoc.addPage([595.28, 841.89]); // A4
        }

        // Apply Annotations
        const pageAnns = annotations[pageData.id] || [];
        for (const ann of pageAnns) {
          // Simplified PDF drawing for demo
        }
      }

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = asNew ? `Annotated_${name}` : name;
      link.click();
      
      if (!asNew) alert("Confirm: Original file would be replaced (Simulation).");
    } catch (e) {
      alert("Error generating PDF export.");
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center text-zinc-500"><Loader2 className="animate-spin mr-3" /> Rendering Multi-page View...</div>;
  if (error) return <div className="flex flex-col items-center justify-center p-12 text-center"><AlertCircle className="text-red-500 mb-4" size={48} /><p>{error}</p></div>;

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden" onClick={(e) => e.stopPropagation()}>
      {/* Sidebar */}
      {showSidebar && (
        <aside className="w-72 border-r border-white/5 bg-zinc-900/40 backdrop-blur-2xl flex flex-col animate-in slide-in-from-left duration-300" onClick={(e) => e.stopPropagation()}>
          <header className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Navigation</h3>
            <button onClick={() => setShowSidebar(false)} className="p-1 hover:bg-white/5 rounded"><XCircle size={14} /></button>
          </header>
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <section>
              <h4 className="text-[10px] font-bold text-blue-500 uppercase mb-3 flex items-center gap-2">
                <Bookmark size={10} /> Bookmarks
              </h4>
              <div className="space-y-2">
                {Array.from(bookmarks).map((id: string) => (
                  <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })} className="w-full text-left p-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs truncate">
                    Page {pages.find(p => p.id === id)?.originalPageIndex || 'Blank'}
                  </button>
                ))}
                {bookmarks.size === 0 && <p className="text-[10px] text-zinc-600 italic">No bookmarks added</p>}
              </div>
            </section>
            <section>
              <h4 className="text-[10px] font-bold text-purple-500 uppercase mb-3 flex items-center gap-2">
                <Layout size={10} /> Selection ({selectedPages.size})
              </h4>
              <button onClick={() => exportPdf(true)} disabled={selectedPages.size === 0} className="w-full py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 rounded-lg text-xs font-bold transition-all">
                Export Selection
              </button>
            </section>
          </div>
        </aside>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Advanced Toolbar */}
        <div className="h-14 border-b border-white/5 bg-zinc-900/80 backdrop-blur-2xl px-6 flex items-center justify-between z-20" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSidebar(!showSidebar)} className={`p-2 rounded-lg transition-all ${showSidebar ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-white/5 text-zinc-400'}`}>
              <Layout size={20} />
            </button>
            <div className="w-px h-6 bg-white/10 mx-2" />
            <button onClick={() => setActiveTool(activeTool === 'pen' ? 'none' : 'pen')} className={`p-2 rounded-lg ${activeTool === 'pen' ? 'bg-blue-500 text-white' : 'hover:bg-white/5 text-zinc-400'}`} title="Pen"><PenTool size={20} /></button>
            <button onClick={() => setActiveTool(activeTool === 'marker' ? 'none' : 'marker')} className={`p-2 rounded-lg ${activeTool === 'marker' ? 'bg-yellow-500 text-black' : 'hover:bg-white/5 text-zinc-400'}`} title="Marker"><Highlighter size={20} /></button>
            <button onClick={() => setActiveTool(activeTool === 'pencil' ? 'none' : 'pencil')} className={`p-2 rounded-lg ${activeTool === 'pencil' ? 'bg-zinc-300 text-black' : 'hover:bg-white/5 text-zinc-400'}`} title="Pencil"><Pencil size={20} /></button>
            <button onClick={() => setActiveTool(activeTool === 'laser' ? 'none' : 'laser')} className={`p-2 rounded-lg ${activeTool === 'laser' ? 'bg-red-500 text-white' : 'hover:bg-white/5 text-zinc-400'}`} title="Laser Pointer"><MousePointer2 size={20} /></button>
            
            {activeTool !== 'none' && activeTool !== 'laser' && (
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded-full border-2 border-white/10 bg-transparent cursor-pointer p-0 overflow-hidden ml-2" />
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-zinc-800 rounded-lg p-1">
              <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="p-1 hover:bg-zinc-700 rounded"><ZoomOut size={16} /></button>
              <span className="text-[10px] font-mono font-bold w-12 text-center text-zinc-400">{Math.round(scale * 100)}%</span>
              <button onClick={() => setScale(s => Math.min(3, s + 0.1))} className="p-1 hover:bg-zinc-700 rounded"><ZoomIn size={16} /></button>
            </div>
            <div className="w-px h-6 bg-white/10 mx-2" />
            <button onClick={() => exportPdf(false)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all">
              <Save size={14} /> Save Changes
            </button>
          </div>
        </div>

        {/* Scrolling Viewport */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden p-12 space-y-12 bg-zinc-950/50 scroll-smooth custom-scrollbar flex flex-col items-center"
          onClick={(e) => {
             // In PDF viewer, we want clicking the empty margins between pages to close it too
             // but let the child elements handle their own stops.
          }}
        >
          {pages.map((pageData, idx) => (
            <div key={pageData.id} className="relative group/page flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              {/* Page Controls Overlay */}
              <div className="absolute -left-16 top-0 flex flex-col gap-2 opacity-0 group-hover/page:opacity-100 transition-opacity">
                <button onClick={() => toggleBookmark(pageData.id)} className={`p-2 rounded-full border transition-all ${bookmarks.has(pageData.id) ? 'bg-yellow-500 border-yellow-400 text-black' : 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-white'}`}>
                  {bookmarks.has(pageData.id) ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                </button>
                <button onClick={() => togglePageSelection(pageData.id)} className={`p-2 rounded-full border transition-all ${selectedPages.has(pageData.id) ? 'bg-blue-500 border-blue-400 text-white' : 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-white'}`}>
                  {selectedPages.has(pageData.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                </button>
                <button onClick={() => undo(pageData.id)} className="p-2 rounded-full bg-zinc-900 border border-white/10 text-zinc-500 hover:text-white">
                  <RotateCcw size={18} />
                </button>
              </div>

              <PdfPage 
                id={pageData.id}
                pdf={pdf} 
                pageData={pageData} 
                scale={scale} 
                tool={activeTool} 
                color={color}
                onAnnotate={(anns) => handleDraw(pageData.id, anns)}
                initialAnnotations={annotations[pageData.id] || []}
                laserPoints={laserPoints}
                onLaserDraw={(p) => setLaserPoints(prev => [...prev, { ...p, id: Math.random().toString() }])}
              />

              {/* In-between Page Insertion */}
              <button 
                onClick={() => insertBlankPage(idx)}
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover/page:opacity-100 hover:opacity-100 transition-all flex items-center gap-2 text-[10px] font-bold text-zinc-500 hover:text-blue-400 uppercase tracking-widest bg-zinc-900 px-4 py-2 rounded-full border border-white/5 shadow-2xl z-10"
              >
                <PlusCircle size={14} /> Insert Blank Page
              </button>
            </div>
          ))}
          
          <div className="h-40" />
        </div>
      </div>
    </div>
  );
};

interface PdfPageProps {
  id: string;
  pdf: any;
  pageData: PageData;
  scale: number;
  tool: string;
  color: string;
  onAnnotate: (anns: Annotation[]) => void;
  initialAnnotations: Annotation[];
  laserPoints: { x: number, y: number, id: string }[];
  onLaserDraw: (p: { x: number, y: number }) => void;
}

const PdfPage: React.FC<PdfPageProps> = ({ id, pdf, pageData, scale, tool, color, onAnnotate, initialAnnotations, laserPoints, onLaserDraw }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const annotationCanvasRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(false);
  const [dims, setDims] = useState({ width: 0, height: 0 });

  const renderPdfPage = useCallback(async () => {
    if (pageData.type !== 'pdf' || !pdf) {
      // Blank page dimensions (A4 Approx)
      setDims({ width: 595.28 * scale, height: 841.89 * scale });
      return;
    }

    setRendering(true);
    try {
      const page = await pdf.getPage(pageData.originalPageIndex);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;
      setDims({ width: viewport.width, height: viewport.height });

      await page.render({ canvasContext: context, viewport }).promise;
    } finally {
      setRendering(false);
    }
  }, [pdf, pageData, scale]);

  useEffect(() => { renderPdfPage(); }, [renderPdfPage]);

  // Annotation Drawing logic
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<{ x: number, y: number }[]>([]);

  const redrawAnnotations = useCallback(() => {
    const canvas = annotationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    [...initialAnnotations, isDrawing ? { type: tool, color, points: currentStroke, width: 2 } : null]
      .filter(Boolean)
      .forEach((ann: any) => {
        if (!ann.points || ann.points.length < 2) return;
        ctx.beginPath();
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = ann.type === 'marker' ? 20 : (ann.type === 'pencil' ? 1 : 2);
        ctx.globalAlpha = ann.type === 'marker' ? 0.3 : (ann.type === 'pencil' ? 0.4 : 1);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.moveTo(ann.points[0].x, ann.points[0].y);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x, ann.points[i].y);
        }
        ctx.stroke();
      });

    // Draw Laser points
    laserPoints.forEach(p => {
       ctx.beginPath();
       ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
       ctx.shadowBlur = 10;
       ctx.shadowColor = 'red';
       ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
       ctx.fill();
    });
  }, [initialAnnotations, isDrawing, currentStroke, tool, color, laserPoints]);

  useEffect(() => { redrawAnnotations(); }, [redrawAnnotations]);

  const startDrawing = (e: React.MouseEvent) => {
    if (tool === 'none') return;
    setIsDrawing(true);
    const rect = annotationCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (tool === 'laser') {
       onLaserDraw({ x, y });
    } else {
       setCurrentStroke([{ x, y }]);
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    const rect = annotationCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'laser') {
      onLaserDraw({ x, y });
    } else {
      setCurrentStroke(prev => [...prev, { x, y }]);
    }
  };

  const endDrawing = () => {
    if (isDrawing && tool !== 'laser' && currentStroke.length > 1) {
      onAnnotate([...initialAnnotations, { 
        type: tool as any, 
        color, 
        points: currentStroke, 
        width: tool === 'marker' ? 20 : 2 
      }]);
    }
    setIsDrawing(false);
    setCurrentStroke([]);
  };

  return (
    <div 
      id={id}
      className="relative bg-white shadow-[0_30px_60px_rgba(0,0,0,0.4)] border border-black/10 select-none cursor-default"
      style={{ width: dims.width, height: dims.height }}
      onClick={(e) => e.stopPropagation()}
    >
      {pageData.type === 'pdf' ? (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      ) : (
        <div className="absolute inset-0 bg-white flex flex-col items-center justify-center border-2 border-dashed border-zinc-200">
           <FilePlus size={48} className="text-zinc-100" />
           <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest mt-4">Annotatable Blank Page</span>
        </div>
      )}

      <canvas 
        ref={annotationCanvasRef} 
        width={dims.width}
        height={dims.height}
        className={`absolute inset-0 w-full h-full z-10 ${tool !== 'none' ? 'cursor-crosshair' : 'cursor-default'}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={endDrawing}
        onMouseLeave={endDrawing}
      />

      {rendering && (
        <div className="absolute inset-0 bg-zinc-900/5 backdrop-blur-[2px] z-20 flex items-center justify-center">
           <Loader2 className="animate-spin text-blue-500" />
        </div>
      )}
    </div>
  );
};

export default PdfViewer;
