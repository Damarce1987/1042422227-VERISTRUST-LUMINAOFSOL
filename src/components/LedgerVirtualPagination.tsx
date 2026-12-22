import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hash, 
  Clock, 
  ArrowRight, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight, 
  Layers, 
  Zap, 
  Maximize2, 
  Minimize2, 
  Download, 
  Cpu, 
  ArrowUp, 
  CheckCircle2,
  Database,
  FileCode,
  Sparkles
} from 'lucide-react';
import { LedgerEntry } from '../types';

interface LedgerVirtualPaginationProps {
  entries: LedgerEntry[];
  totalOriginalCount: number;
  onVerify: (hash: string) => void;
  onAddStressTestEntries?: (count: number) => void;
  searchQuery?: string;
}

const TYPE_COLORS: Record<string, string> = {
  IDENTITY: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  ATTESTATION: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  ANONYMIZATION: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  PATENT: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  VC_ISSUANCE: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  BIO_LLM: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  GEO_IA: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  SYNAPSE: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  WIKI: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  THOUGHT_ECHO: "bg-red-500/10 text-red-400 border-red-500/20",
  MICELIAL_SYNC: "bg-green-500/10 text-green-400 border-green-500/20",
  LEGADO_HUMAN: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  TVEI: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  OERSTED_MAG: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
  WALLET_TRANSACTION: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  IEC_SYNC: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  LUMINA_BOT_TX: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export const LedgerVirtualPagination: React.FC<LedgerVirtualPaginationProps> = ({
  entries,
  totalOriginalCount,
  onVerify,
  onAddStressTestEntries,
  searchQuery
}) => {
  // View mode: 'pagination' or 'virtual'
  const [viewMode, setViewMode] = useState<'pagination' | 'virtual'>('pagination');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [jumpPageInput, setJumpPageInput] = useState<string>('');

  // UI preferences
  const [isCompactMode, setIsCompactMode] = useState<boolean>(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [copiedPayloadId, setCopiedPayloadId] = useState<number | null>(null);
  const [expandedPayloadIds, setExpandedPayloadIds] = useState<Record<number, boolean>>({});

  // Virtual Windowing State & Refs
  const virtualContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState<number>(0);
  const [containerHeight, setContainerHeight] = useState<number>(650);
  const [showScrollTopBtn, setShowScrollTopBtn] = useState<boolean>(false);

  // Dynamic estimated height depending on compact mode
  const estimatedItemHeight = isCompactMode ? 140 : 210;
  const overscan = 4; // Render buffer items above and below

  // Reset to page 1 if filtered entries count changes
  useEffect(() => {
    setCurrentPage(1);
  }, [entries.length, searchQuery]);

  // Total pages calculation
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));

  // Current page entries for pagination mode
  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return entries.slice(start, start + pageSize);
  }, [entries, currentPage, pageSize]);

  // Handle page changes
  const handlePageChange = (page: number) => {
    const validPage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(validPage);
    if (viewMode === 'pagination' && virtualContainerRef.current) {
      virtualContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpPageInput, 10);
    if (!isNaN(parsed)) {
      handlePageChange(parsed);
      setJumpPageInput('');
    }
  };

  // Virtual Windowing calculations
  const totalVirtualHeight = entries.length * estimatedItemHeight;

  // Listen to scroll events on container with RAF throttling
  useEffect(() => {
    const container = virtualContainerRef.current;
    if (!container || viewMode !== 'virtual') return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (container) {
            setScrollTop(container.scrollTop);
            setShowScrollTopBtn(container.scrollTop > 400);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    const handleResize = () => {
      if (container) {
        setContainerHeight(container.clientHeight || 650);
      }
    };

    handleResize();
    container.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [viewMode]);

  // Calculate visible range for virtual list
  const { startIndex, endIndex, virtualVisibleEntries, topPadding, bottomPadding } = useMemo(() => {
    if (viewMode !== 'virtual' || entries.length === 0) {
      return { 
        startIndex: 0, 
        endIndex: paginatedEntries.length, 
        virtualVisibleEntries: paginatedEntries, 
        topPadding: 0, 
        bottomPadding: 0 
      };
    }

    const calculatedStart = Math.max(0, Math.floor(scrollTop / estimatedItemHeight) - overscan);
    const calculatedEnd = Math.min(
      entries.length,
      Math.ceil((scrollTop + containerHeight) / estimatedItemHeight) + overscan
    );

    const slice = entries.slice(calculatedStart, calculatedEnd);
    const top = calculatedStart * estimatedItemHeight;
    const bottom = Math.max(0, (entries.length - calculatedEnd) * estimatedItemHeight);

    return {
      startIndex: calculatedStart,
      endIndex: calculatedEnd,
      virtualVisibleEntries: slice,
      topPadding: top,
      bottomPadding: bottom
    };
  }, [viewMode, entries, paginatedEntries, scrollTop, estimatedItemHeight, containerHeight]);

  // Copy helpers
  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleCopyPayload = (id: number, data: any) => {
    const str = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(str);
    setCopiedPayloadId(id);
    setTimeout(() => setCopiedPayloadId(null), 2000);
  };

  const togglePayloadExpand = (id: number) => {
    setExpandedPayloadIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Scroll to top in virtual mode
  const scrollToTop = () => {
    if (virtualContainerRef.current) {
      virtualContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Export visible entries as JSON
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum_ledger_export_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Generate pagination buttons array
  const paginationButtons = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | string)[] = [];
    pages.push(1);
    
    if (currentPage > 3) {
      pages.push('...');
    }
    
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    if (currentPage < totalPages - 2) {
      pages.push('...');
    }
    
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  // Render individual entry item
  const renderEntryRow = (entry: LedgerEntry, indexInSlice: number) => {
    const isExpanded = expandedPayloadIds[entry.id] ?? false;
    let parsedPayload: any = entry.data;
    try {
      if (typeof entry.data === 'string') {
        parsedPayload = JSON.parse(entry.data);
      }
    } catch {
      parsedPayload = entry.data;
    }

    const isCopied = copiedHash === entry.hash;
    const isPayloadCopied = copiedPayloadId === entry.id;

    return (
      <div 
        key={entry.id} 
        className={`p-5 hover:bg-white/[0.02] transition-colors border-b border-[#1A1B1E] ${
          isCompactMode ? 'py-3.5' : 'py-5'
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-xs font-mono text-gray-400 border border-white/5 shadow-inner">
              #{entry.id}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono border font-semibold ${
                  TYPE_COLORS[entry.type] || "bg-gray-500/10 text-gray-400 border-gray-500/20"
                }`}>
                  {entry.type}
                </span>
                <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gray-600" />
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopyHash(entry.hash)}
              className="text-[10px] font-mono text-gray-500 hover:text-gray-300 px-2 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/5 transition-all flex items-center gap-1"
              title="Copy Block Hash"
            >
              {isCopied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy Hash</span>
                </>
              )}
            </button>

            <button 
              onClick={() => onVerify(entry.hash)}
              className="text-[10px] font-mono text-emerald-400/90 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2.5 py-1 rounded transition-all flex items-center gap-1 font-semibold"
            >
              VERIFY <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <div>
              <label className="text-[9px] font-mono text-gray-600 uppercase tracking-wider block mb-1">
                Block Hash (SHA-256)
              </label>
              <div className="bg-black/50 p-2 rounded-lg border border-white/5 flex items-center gap-2">
                <Hash className="w-3 h-3 text-emerald-500/60 shrink-0" />
                <code className="text-[10px] text-emerald-400 truncate font-mono select-all">
                  {entry.hash}
                </code>
              </div>
            </div>

            <div>
              <label className="text-[9px] font-mono text-gray-600 uppercase tracking-wider block mb-1">
                Previous Hash Link
              </label>
              <div className="bg-black/30 p-2 rounded-lg border border-white/5 flex items-center gap-2">
                <code className="text-[10px] text-gray-500 truncate font-mono select-all">
                  {entry.prev_hash || '0000000000000000000000000000000000000000000000000000000000000000'}
                </code>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600 uppercase tracking-wider">
                Payload Data
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleCopyPayload(entry.id, entry.data)}
                  className="text-[9px] font-mono text-gray-500 hover:text-gray-300 flex items-center gap-1 hover:underline"
                >
                  {isPayloadCopied ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                  <span>{isPayloadCopied ? 'Copied' : 'Copy'}</span>
                </button>
                <span>•</span>
                <button
                  onClick={() => togglePayloadExpand(entry.id)}
                  className="text-[9px] font-mono text-cyan-400/80 hover:text-cyan-300 flex items-center gap-1 hover:underline"
                >
                  {isExpanded ? <Minimize2 className="w-2.5 h-2.5" /> : <Maximize2 className="w-2.5 h-2.5" />}
                  <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                </button>
              </div>
            </div>

            <div className={`bg-black/50 p-2.5 rounded-lg border border-white/5 overflow-hidden transition-all ${
              isExpanded ? 'max-h-80 overflow-y-auto custom-scrollbar' : isCompactMode ? 'max-h-16' : 'max-h-28'
            }`}>
              <pre className="text-[10px] text-gray-400 whitespace-pre-wrap break-all leading-relaxed font-mono">
                {JSON.stringify(parsedPayload, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* High-Performance Ledger Controls Bar */}
      <div className="px-5 py-3 bg-[#111215] border-b border-[#2A2B2F] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Left: View Mode Toggle (Pagination vs Virtual Window) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-black/60 p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setViewMode('pagination')}
              className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === 'pagination'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Page-by-page rendering with instant page jumping"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Pagination</span>
            </button>

            <button
              onClick={() => setViewMode('virtual')}
              className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === 'virtual'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="High-performance virtual scrolling window for 100,000+ entries"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Virtual List (Windowed)</span>
            </button>
          </div>

          {/* Density toggle */}
          <button
            onClick={() => setIsCompactMode(!isCompactMode)}
            className={`px-2.5 py-1 rounded-lg border text-[10px] transition-colors flex items-center gap-1 ${
              isCompactMode
                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                : 'bg-white/5 text-gray-400 border-white/5 hover:text-gray-200'
            }`}
            title="Toggle compact card spacing"
          >
            {isCompactMode ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
            <span>{isCompactMode ? 'Dense' : 'Spacious'}</span>
          </button>
        </div>

        {/* Right: Metrics & Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Stress test button to test massive loads */}
          {onAddStressTestEntries && (
            <button
              onClick={() => onAddStressTestEntries(500)}
              className="px-2 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 rounded text-[10px] transition-all flex items-center gap-1"
              title="Inject 500 simulated cryptographic blocks into the ledger to test virtualization throughput"
            >
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>+500 Stress Blocks</span>
            </button>
          )}

          {/* Export button */}
          <button
            onClick={handleExportJSON}
            className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded text-[10px] transition-all flex items-center gap-1"
            title="Download visible ledger entries as JSON"
          >
            <Download className="w-3 h-3" />
            <span>Export JSON</span>
          </button>

          {/* Page size dropdown (if in pagination mode) */}
          {viewMode === 'pagination' && (
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
              <span>Per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-black/60 border border-white/10 rounded px-2 py-0.5 text-emerald-400 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={250}>250</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Virtual Mode Status HUD */}
      {viewMode === 'virtual' && (
        <div className="px-5 py-2 bg-[#0c0d0f] border-b border-[#2A2B2F] flex items-center justify-between text-[10px] font-mono text-gray-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Zap className="w-3 h-3" /> Virtual Engine Active
            </span>
            <span className="text-gray-600">|</span>
            <span>
              Rendering DOM: <strong className="text-emerald-400">{virtualVisibleEntries.length}</strong> / {entries.length} items
            </span>
            <span className="text-gray-600">|</span>
            <span>
              Window: <strong className="text-gray-300">[{startIndex + 1} - {endIndex}]</strong>
            </span>
          </div>

          <div className="text-gray-500 hidden sm:block">
            Memory Saved: ~{entries.length > 0 ? (((entries.length - virtualVisibleEntries.length) / entries.length) * 100).toFixed(1) : 0}% DOM allocations
          </div>
        </div>
      )}

      {/* Main Entries Scrollable Container */}
      <div 
        ref={virtualContainerRef}
        className="flex-1 overflow-y-auto max-h-[620px] custom-scrollbar relative"
      >
        {viewMode === 'pagination' ? (
          /* Pagination List View */
          <div>
            {paginatedEntries.map((entry, index) => renderEntryRow(entry, index))}
          </div>
        ) : (
          /* Virtualized List View with Spacers */
          <div style={{ height: `${totalVirtualHeight}px`, position: 'relative' }}>
            <div style={{ transform: `translateY(${topPadding}px)` }}>
              {virtualVisibleEntries.map((entry, index) => renderEntryRow(entry, index))}
            </div>
          </div>
        )}

        {/* Floating Scroll to Top button for Virtual mode */}
        {viewMode === 'virtual' && showScrollTopBtn && (
          <button
            onClick={scrollToTop}
            className="sticky bottom-4 right-4 ml-auto mr-4 mb-4 p-2.5 rounded-full bg-emerald-600/90 text-white shadow-lg hover:bg-emerald-500 transition-all flex items-center gap-1.5 text-xs font-mono border border-emerald-400/30"
            title="Scroll to Top"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Top</span>
          </button>
        )}
      </div>

      {/* Footer Navigation Bar for Pagination Mode */}
      {viewMode === 'pagination' && entries.length > 0 && (
        <div className="p-4 bg-[#0E0F12] border-t border-[#2A2B2F] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          {/* Entries summary */}
          <div className="text-gray-400 text-[11px]">
            Showing <strong className="text-emerald-400">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong className="text-emerald-400">{Math.min(currentPage * pageSize, entries.length)}</strong> of{' '}
            <strong className="text-gray-200">{entries.length}</strong> blocks
            {entries.length !== totalOriginalCount && (
              <span className="text-gray-500 ml-1.5">(Filtered from {totalOriginalCount})</span>
            )}
          </div>

          {/* Page controls */}
          <div className="flex items-center gap-1.5">
            {/* First Page */}
            <button
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="First Page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>

            {/* Previous Page */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {/* Number buttons */}
            <div className="flex items-center gap-1">
              {paginationButtons.map((btn, idx) => {
                if (btn === '...') {
                  return (
                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-600 text-xs">
                      ...
                    </span>
                  );
                }
                const pageNum = Number(btn);
                const isActive = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`min-w-[28px] h-7 px-1.5 rounded-md text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-500 text-black shadow-sm font-bold'
                        : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* Next Page */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Last Page */}
            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Last Page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Jump to Page Form */}
          <form onSubmit={handleJumpSubmit} className="flex items-center gap-1.5 text-[11px]">
            <span className="text-gray-500">Go:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPageInput}
              onChange={(e) => setJumpPageInput(e.target.value)}
              placeholder={`${currentPage}`}
              className="w-12 bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-center text-xs text-gray-200 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded hover:bg-emerald-500/20 transition-all font-semibold"
            >
              Jump
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
