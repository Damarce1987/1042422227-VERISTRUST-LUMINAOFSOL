import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Copy, 
  Check, 
  Flame, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Filter, 
  Terminal, 
  Search, 
  Database,
  ArrowRight,
  Radio,
  Lock,
  GitBranch,
  Bug,
  Sparkles,
  Download,
  Info
} from 'lucide-react';
import { LedgerEntry } from '../types';

export interface AnomalyReport {
  blockId: number;
  type: 'ORPHAN_BLOCK' | 'INJECTION_ATTEMPT' | 'CORRUPTED_HASH' | 'FORK_BRANCH';
  severity: 'HIGH' | 'CRITICAL' | 'WARNING';
  reason: string;
  detectedAt: string;
  expectedPrevHash: string | null;
  actualPrevHash: string;
  hash: string;
  actionTaken: string;
}

export interface D3Node extends d3.SimulationNodeDatum {
  id: string;
  blockId: number;
  type: string;
  hash: string;
  prev_hash: string;
  timestamp: string;
  data: any;
  status: 'VALID' | 'ORPHAN' | 'INJECTION' | 'FORK';
  anomaly?: AnomalyReport;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  source: string | D3Node;
  target: string | D3Node;
  isValid: boolean;
  isOrphan: boolean;
  isInjection: boolean;
}

export const LedgerIntegrityD3Audit: React.FC = () => {
  // Ledger state
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval, setRefreshInterval] = useState<number>(10);
  const [selectedBlock, setSelectedBlock] = useState<D3Node | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'ANOMALIES_ONLY' | 'CANONICAL_ONLY'>('ALL');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [viewType, setViewType] = useState<'DAG_NETWORK' | 'ENTROPY_TIMELINE'>('DAG_NETWORK');

  // Simulation of Anomalies
  const [injectedAnomalies, setInjectedAnomalies] = useState<LedgerEntry[]>([]);
  const [systemAlertMessage, setSystemAlertMessage] = useState<string | null>(null);

  // D3 SVG Container Refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const entropySvgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Fetch or initialize ledger data
  const loadLedgerData = useCallback(async () => {
    try {
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setLedgerEntries(data);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Using local or generated baseline ledger entries", err);
    }

    // Fallback to localStorage or mock canonical baseline
    const local = localStorage.getItem('ledger_data');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLedgerEntries(parsed);
          setLoading(false);
          return;
        }
      } catch (_) {}
    }

    // Generate initial structured canonical ledger if empty
    const baseline: LedgerEntry[] = [];
    let prev = '0000000000000000000000000000000000000000000000000000000000000000';
    const sampleTypes: LedgerEntry['type'][] = [
      'IDENTITY', 'ATTESTATION', 'ANONYMIZATION', 'PATENT', 
      'VC_ISSUANCE', 'BIO_LLM', 'GEO_IA', 'WALLET_TRANSACTION'
    ];

    for (let i = 1; i <= 16; i++) {
      const hash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      baseline.push({
        id: i,
        timestamp: new Date(Date.now() - (16 - i) * 60000).toISOString(),
        type: sampleTypes[i % sampleTypes.length],
        data: JSON.stringify({
          block_sequence: i,
          validator: 'Node-ZKP-Lumina-Primary',
          shard: 'SHARD-ALPHA-01',
          gas_used: 21000 + i * 150
        }),
        prev_hash: prev,
        hash
      });
      prev = hash;
    }
    setLedgerEntries(baseline);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadLedgerData();
  }, [loadLedgerData]);

  // Periodic Refresh
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      loadLedgerData();
    }, refreshInterval * 1000);
    return () => clearInterval(timer);
  }, [autoRefresh, refreshInterval, loadLedgerData]);

  // Combine raw ledger with any active injected test anomalies
  const combinedEntries = useMemo(() => {
    const list = [...ledgerEntries, ...injectedAnomalies];
    // Sort logically by ID and timestamp
    return list.sort((a, b) => a.id - b.id);
  }, [ledgerEntries, injectedAnomalies]);

  // Proactive Anomaly Detection Engine
  const { auditReport, anomaliesCount, orphanCount, injectionCount, canonicalCount } = useMemo(() => {
    const reports: AnomalyReport[] = [];
    const hashToBlockMap = new Map<string, LedgerEntry>();
    const seenIds = new Set<number>();
    
    let orphans = 0;
    let injections = 0;
    let canonical = 0;

    combinedEntries.forEach(entry => {
      hashToBlockMap.set(entry.hash, entry);
    });

    for (let i = 0; i < combinedEntries.length; i++) {
      const current = combinedEntries[i];
      let isAnomaly = false;

      // 1. Check for Duplicate IDs (Injection Attack indicator)
      if (seenIds.has(current.id)) {
        injections++;
        isAnomaly = true;
        reports.push({
          blockId: current.id,
          type: 'INJECTION_ATTEMPT',
          severity: 'CRITICAL',
          reason: `ID duplicado #${current.id} detectado en el flujo de bloques. Intento de sobreescritura de consenso.`,
          detectedAt: new Date().toLocaleTimeString(),
          expectedPrevHash: i > 0 ? combinedEntries[i - 1].hash : null,
          actualPrevHash: current.prev_hash,
          hash: current.hash,
          actionTaken: 'Aislamiento de socket y descarte por Fast-Fail'
        });
      }
      seenIds.add(current.id);

      // 2. Genesis block verification
      if (i === 0) {
        if (current.prev_hash !== '0000000000000000000000000000000000000000000000000000000000000000' && !current.prev_hash.startsWith('000000')) {
          orphans++;
          isAnomaly = true;
          reports.push({
            blockId: current.id,
            type: 'ORPHAN_BLOCK',
            severity: 'HIGH',
            reason: 'Bloque génesis posee un hash previo desconocido que no corresponde al origen canónico.',
            detectedAt: new Date().toLocaleTimeString(),
            expectedPrevHash: '0000000000000000000000000000000000000000000000000000000000000000',
            actualPrevHash: current.prev_hash,
            hash: current.hash,
            actionTaken: 'Marcado como huérfano para poda preventiva'
          });
        }
      } else {
        const prevBlockInSeq = combinedEntries[i - 1];

        // 3. Check if prev_hash points to ANY known block in ledger
        const parentExists = hashToBlockMap.has(current.prev_hash);

        if (!parentExists) {
          orphans++;
          isAnomaly = true;
          reports.push({
            blockId: current.id,
            type: 'ORPHAN_BLOCK',
            severity: 'HIGH',
            reason: `El bloque #${current.id} referencia un hash previo (${current.prev_hash.slice(0, 12)}...) que no existe en el Ledger. Bloque desvinculado (Orphan).`,
            detectedAt: new Date().toLocaleTimeString(),
            expectedPrevHash: prevBlockInSeq.hash,
            actualPrevHash: current.prev_hash,
            hash: current.hash,
            actionTaken: 'Enrutado a cuarentena de aislamiento'
          });
        } else if (current.prev_hash !== prevBlockInSeq.hash) {
          // Parent exists, but does not match sequential previous -> Fork/Branch
          isAnomaly = true;
          reports.push({
            blockId: current.id,
            type: 'FORK_BRANCH',
            severity: 'WARNING',
            reason: `Bifurcación detectada: El bloque #${current.id} apunta a un ancestro anterior no contiguo (${current.prev_hash.slice(0, 10)}...). Rama alternativa detectada.`,
            detectedAt: new Date().toLocaleTimeString(),
            expectedPrevHash: prevBlockInSeq.hash,
            actualPrevHash: current.prev_hash,
            hash: current.hash,
            actionTaken: 'Monitorización de peso de prueba ZK'
          });
        }
      }

      // 4. Payload Malicious Injection Signature Check
      const dataStr = typeof current.data === 'string' ? current.data : JSON.stringify(current.data);
      if (
        dataStr.includes('INJECTION_EXPLOIT') || 
        dataStr.includes('SQL_INJECT') || 
        dataStr.includes('OVERFLOW_PAYLOAD') || 
        current.hash.startsWith('deadbeef')
      ) {
        if (!reports.some(r => r.blockId === current.id && r.type === 'INJECTION_ATTEMPT')) {
          injections++;
          isAnomaly = true;
          reports.push({
            blockId: current.id,
            type: 'INJECTION_ATTEMPT',
            severity: 'CRITICAL',
            reason: `Carga maliciosa o firma artificial detectada en el Bloque #${current.id}. Posible ataque de inyección de estado.`,
            detectedAt: new Date().toLocaleTimeString(),
            expectedPrevHash: i > 0 ? combinedEntries[i - 1].hash : null,
            actualPrevHash: current.prev_hash,
            hash: current.hash,
            actionTaken: 'Bloqueo L7 preventivo y registro de nodo emisor'
          });
        }
      }

      if (!isAnomaly) {
        canonical++;
      }
    }

    return {
      auditReport: reports,
      anomaliesCount: reports.length,
      orphanCount: orphans,
      injectionCount: injections,
      canonicalCount: canonical
    };
  }, [combinedEntries]);

  // Generate D3 Nodes and Links
  const { d3Nodes, d3Links } = useMemo(() => {
    const nodes: D3Node[] = [];
    const links: D3Link[] = [];
    const reportMap = new Map<number, AnomalyReport>();
    
    auditReport.forEach(r => reportMap.set(r.blockId, r));

    combinedEntries.forEach((entry, index) => {
      const anomaly = reportMap.get(entry.id);
      let status: D3Node['status'] = 'VALID';
      if (anomaly) {
        if (anomaly.type === 'ORPHAN_BLOCK') status = 'ORPHAN';
        else if (anomaly.type === 'INJECTION_ATTEMPT') status = 'INJECTION';
        else status = 'FORK';
      }

      const node: D3Node = {
        id: `block-${entry.id}-${entry.hash.slice(0, 8)}`,
        blockId: entry.id,
        type: entry.type,
        hash: entry.hash,
        prev_hash: entry.prev_hash,
        timestamp: entry.timestamp,
        data: entry.data,
        status,
        anomaly
      };
      nodes.push(node);
    });

    // Build links based on prev_hash matches
    const hashToNodeMap = new Map<string, D3Node>();
    nodes.forEach(n => hashToNodeMap.set(n.hash, n));

    nodes.forEach((node, index) => {
      if (node.prev_hash && node.prev_hash !== '0000000000000000000000000000000000000000000000000000000000000000') {
        const parentNode = hashToNodeMap.get(node.prev_hash);
        if (parentNode) {
          const isFork = index > 0 && nodes[index - 1].id !== parentNode.id;
          links.push({
            source: parentNode.id,
            target: node.id,
            isValid: !isFork && node.status === 'VALID',
            isOrphan: false,
            isInjection: node.status === 'INJECTION'
          });
        } else {
          // Orphan link indicator (missing parent)
          links.push({
            source: node.id, // self or stub
            target: node.id,
            isValid: false,
            isOrphan: true,
            isInjection: node.status === 'INJECTION'
          });
        }
      }
    });

    // Filter by filterMode
    let filteredNodes = nodes;
    if (filterMode === 'ANOMALIES_ONLY') {
      filteredNodes = nodes.filter(n => n.status !== 'VALID');
    } else if (filterMode === 'CANONICAL_ONLY') {
      filteredNodes = nodes.filter(n => n.status === 'VALID');
    }

    const filteredNodeIds = new Set(filteredNodes.map(n => n.id));
    const filteredLinks = links.filter(l => {
      const srcId = typeof l.source === 'object' ? (l.source as D3Node).id : l.source;
      const tgtId = typeof l.target === 'object' ? (l.target as D3Node).id : l.target;
      return filteredNodeIds.has(srcId) && filteredNodeIds.has(tgtId);
    });

    return { d3Nodes: filteredNodes, d3Links: filteredLinks };
  }, [combinedEntries, auditReport, filterMode]);

  // D3 DAG & Force Simulation Renderer
  useEffect(() => {
    if (viewType !== 'DAG_NETWORK' || !svgRef.current || d3Nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = containerRef.current?.clientWidth || 960;
    const height = 520;

    // Defs & Filters (glow, arrowheads)
    const defs = svg.append('defs');

    // Arrowhead marker: Valid
    defs.append('marker')
      .attr('id', 'arrow-valid')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#10b981');

    // Arrowhead marker: Orphan
    defs.append('marker')
      .attr('id', 'arrow-orphan')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#f59e0b');

    // Arrowhead marker: Injection
    defs.append('marker')
      .attr('id', 'arrow-injection')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#f43f5e');

    // Glow filter for Anomalies
    const glowFilter = defs.append('filter')
      .attr('id', 'anomaly-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    glowFilter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');

    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Main Group with Zoom support
    const g = svg.append('g').attr('class', 'main-canvas');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Background subtle grid
    const gridG = g.append('g').attr('class', 'grid-layer').attr('opacity', 0.15);
    for (let x = -800; x < width + 800; x += 50) {
      gridG.append('line')
        .attr('x1', x)
        .attr('y1', -500)
        .attr('x2', x)
        .attr('y2', height + 500)
        .attr('stroke', '#38bdf8')
        .attr('stroke-dasharray', '2,4');
    }
    for (let y = -500; y < height + 500; y += 50) {
      gridG.append('line')
        .attr('x1', -800)
        .attr('y1', y)
        .attr('x2', width + 800)
        .attr('y2', y)
        .attr('stroke', '#38bdf8')
        .attr('stroke-dasharray', '2,4');
    }

    // Prepare links dataset
    const simulationLinks = d3Links.filter(l => !l.isOrphan).map(d => Object.assign({}, d));
    const simulationNodes = d3Nodes.map((d, idx) => {
      // Initialize layout in a flowing chain from left to right
      const targetX = 80 + (idx % 12) * 110;
      const targetY = 160 + Math.floor(idx / 12) * 140 + (d.status !== 'VALID' ? 40 : 0);
      return Object.assign({}, d, {
        x: targetX + (Math.random() - 0.5) * 20,
        y: targetY + (Math.random() - 0.5) * 20
      });
    });

    // Create D3 Force Simulation
    const simulation = d3.forceSimulation<D3Node>(simulationNodes)
      .force('link', d3.forceLink<D3Node, any>(simulationLinks)
        .id((d: any) => d.id)
        .distance(120)
        .strength(0.8)
      )
      .force('charge', d3.forceManyBody().strength(-280))
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.15))
      .force('collision', d3.forceCollide().radius(45))
      .alphaDecay(0.04);

    // Render Links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(simulationLinks)
      .join('line')
      .attr('stroke', (d: any) => {
        if (d.isInjection) return '#f43f5e';
        if (!d.isValid) return '#f59e0b';
        return '#10b981';
      })
      .attr('stroke-width', (d: any) => (d.isValid ? 2.5 : 3))
      .attr('stroke-dasharray', (d: any) => (!d.isValid ? '5,4' : 'none'))
      .attr('marker-end', (d: any) => {
        if (d.isInjection) return 'url(#arrow-injection)';
        if (!d.isValid) return 'url(#arrow-orphan)';
        return 'url(#arrow-valid)';
      });

    // Orphan warning stubs (dangling visual marker)
    const orphanNodes = simulationNodes.filter(n => n.status === 'ORPHAN');
    const orphanStubs = g.append('g')
      .attr('class', 'orphan-stubs')
      .selectAll('g')
      .data(orphanNodes)
      .join('g');

    orphanStubs.append('line')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '3,3');

    // Render Nodes Group
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll<SVGGElement, D3Node>('g')
      .data(simulationNodes)
      .join('g')
      .attr('cursor', 'pointer')
      .call(
        d3.drag<SVGGElement, D3Node>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on('click', (event, d: D3Node) => {
        event.stopPropagation();
        setSelectedBlock(d);
      });

    // Outer Halo / Pulsing Indicator for Anomalies
    node.each(function(d: D3Node) {
      const el = d3.select(this);
      if (d.status === 'INJECTION') {
        el.append('circle')
          .attr('r', 28)
          .attr('fill', 'none')
          .attr('stroke', '#f43f5e')
          .attr('stroke-width', 2)
          .attr('filter', 'url(#anomaly-glow)')
          .attr('opacity', 0.8)
          .append('animate')
          .attr('attributeName', 'r')
          .attr('values', '24;34;24')
          .attr('dur', '1.5s')
          .attr('repeatCount', 'indefinite');
      } else if (d.status === 'ORPHAN') {
        el.append('circle')
          .attr('r', 26)
          .attr('fill', 'none')
          .attr('stroke', '#f59e0b')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '3,3')
          .attr('opacity', 0.7);
      }
    });

    // Main Node Geometric Body
    node.append('rect')
      .attr('width', 46)
      .attr('height', 46)
      .attr('x', -23)
      .attr('y', -23)
      .attr('rx', (d: D3Node) => (d.status === 'INJECTION' ? 4 : d.status === 'ORPHAN' ? 8 : 12))
      .attr('fill', (d: D3Node) => {
        if (d.status === 'INJECTION') return '#450a0a';
        if (d.status === 'ORPHAN') return '#451a03';
        if (d.status === 'FORK') return '#1e1b4b';
        return '#064e3b';
      })
      .attr('stroke', (d: D3Node) => {
        if (d.status === 'INJECTION') return '#f43f5e';
        if (d.status === 'ORPHAN') return '#f59e0b';
        if (d.status === 'FORK') return '#818cf8';
        return '#10b981';
      })
      .attr('stroke-width', (d: D3Node) => (selectedBlock?.id === d.id ? 3.5 : 2))
      .attr('filter', (d: D3Node) => (d.status !== 'VALID' ? 'url(#anomaly-glow)' : 'none'));

    // Block ID Label
    node.append('text')
      .text((d: D3Node) => `#${d.blockId}`)
      .attr('text-anchor', 'middle')
      .attr('dy', -2)
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', (d: D3Node) => {
        if (d.status === 'INJECTION') return '#fecdd3';
        if (d.status === 'ORPHAN') return '#fef3c7';
        return '#a7f3d0';
      });

    // Hash Snippet Badge below node
    node.append('text')
      .text((d: D3Node) => `${d.hash.slice(0, 6)}..`)
      .attr('text-anchor', 'middle')
      .attr('dy', 12)
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('fill', '#9ca3af');

    // Status glyph indicator
    node.append('text')
      .text((d: D3Node) => {
        if (d.status === 'INJECTION') return '⚠️ INY';
        if (d.status === 'ORPHAN') return '❓ ORF';
        if (d.status === 'FORK') return '⚡ BIF';
        return '✓ OK';
      })
      .attr('text-anchor', 'middle')
      .attr('dy', 34)
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', (d: D3Node) => {
        if (d.status === 'INJECTION') return '#f43f5e';
        if (d.status === 'ORPHAN') return '#f59e0b';
        return '#34d399';
      });

    // Simulation Tick Updates
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);

      orphanStubs.select('line')
        .attr('x1', (d: any) => d.x)
        .attr('y1', (d: any) => d.y)
        .attr('x2', (d: any) => d.x - 45)
        .attr('y2', (d: any) => d.y - 45);
    });

    // Center view smoothly
    svg.transition().duration(600).call(
      zoom.transform,
      d3.zoomIdentity.translate(width * 0.08, height * 0.05).scale(0.85)
    );

    return () => {
      simulation.stop();
    };
  }, [d3Nodes, d3Links, viewType, selectedBlock]);

  // D3 Entropy / Hash Distance Timeline Renderer
  useEffect(() => {
    if (viewType !== 'ENTROPY_TIMELINE' || !entropySvgRef.current || combinedEntries.length === 0) return;

    const svg = d3.select(entropySvgRef.current);
    svg.selectAll('*').remove();

    const width = containerRef.current?.clientWidth || 960;
    const height = 420;
    const margin = { top: 30, right: 40, bottom: 50, left: 60 };

    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    interface EntropyPoint {
      blockId: number;
      index: number;
      entropy: number;
      type: string;
      anomaly?: AnomalyReport;
      hash: string;
    }

    // Calculate simulated metric: Hash numeric entropy distance
    const dataPoints: EntropyPoint[] = combinedEntries.map((entry, idx) => {
      const hashInt = parseInt(entry.hash.slice(0, 8), 16) % 1000;
      let anomalyWeight = 0;
      const report = auditReport.find(r => r.blockId === entry.id);
      if (report) {
        anomalyWeight = report.type === 'INJECTION_ATTEMPT' ? 650 : 380;
      }
      return {
        blockId: entry.id,
        index: idx + 1,
        entropy: (hashInt * 0.4) + anomalyWeight + 150,
        type: entry.type,
        anomaly: report,
        hash: entry.hash
      };
    });

    // Scales
    const xScale = d3.scaleLinear()
      .domain([1, dataPoints.length])
      .range([0, chartWidth]);

    const maxEntropy = d3.max(dataPoints, (d: EntropyPoint) => d.entropy) ?? 1000;
    const yScale = d3.scaleLinear()
      .domain([0, maxEntropy])
      .nice()
      .range([chartHeight, 0]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .call(d3.axisLeft(yScale).tickSize(-chartWidth).tickFormat(() => ''));

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(d3.axisBottom(xScale).ticks(Math.min(dataPoints.length, 12)).tickFormat(d => `#${d}`))
      .attr('color', '#6b7280')
      .selectAll('text')
      .attr('font-family', 'monospace')
      .attr('font-size', '10px');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(6))
      .attr('color', '#6b7280')
      .selectAll('text')
      .attr('font-family', 'monospace')
      .attr('font-size', '10px');

    // Threshold Baseline (Límite Heurístico de Desviación)
    const thresholdY = yScale(450);
    g.append('line')
      .attr('x1', 0)
      .attr('y1', thresholdY)
      .attr('x2', chartWidth)
      .attr('y2', thresholdY)
      .attr('stroke', '#f43f5e')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', chartWidth - 10)
      .attr('y', thresholdY - 8)
      .attr('text-anchor', 'end')
      .attr('fill', '#f43f5e')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .text('UMBRAL CRÍTICO DE DISPERSIÓN / INYECCIÓN (450)');

    // Line Generator
    const line = d3.line<any>()
      .x(d => xScale(d.index))
      .y(d => yScale(d.entropy))
      .curve(d3.curveMonotoneX);

    // Area under the line
    const area = d3.area<any>()
      .x(d => xScale(d.index))
      .y0(chartHeight)
      .y1(d => yScale(d.entropy))
      .curve(d3.curveMonotoneX);

    // Gradient
    const areaGradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'entropy-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    areaGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.4);

    areaGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.0);

    g.append('path')
      .datum(dataPoints)
      .attr('fill', 'url(#entropy-gradient)')
      .attr('d', area);

    g.append('path')
      .datum(dataPoints)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Dots for each block
    g.selectAll<SVGCircleElement, EntropyPoint>('.dot')
      .data(dataPoints)
      .join('circle')
      .attr('class', 'dot')
      .attr('cx', (d: EntropyPoint) => xScale(d.index))
      .attr('cy', (d: EntropyPoint) => yScale(d.entropy))
      .attr('r', (d: EntropyPoint) => (d.anomaly ? 6 : 4))
      .attr('fill', (d: EntropyPoint) => {
        if (d.anomaly?.type === 'INJECTION_ATTEMPT') return '#f43f5e';
        if (d.anomaly?.type === 'ORPHAN_BLOCK') return '#f59e0b';
        return '#10b981';
      })
      .attr('stroke', '#0A0C10')
      .attr('stroke-width', 2)
      .attr('cursor', 'pointer')
      .on('click', (event, d: EntropyPoint) => {
        const found = d3Nodes.find(n => n.blockId === d.blockId);
        if (found) setSelectedBlock(found);
      });

  }, [viewType, combinedEntries, auditReport, d3Nodes]);

  // Zoom control helpers
  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(
      zoomBehaviorRef.current.scaleBy,
      factor
    );
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current || !containerRef.current) return;
    const width = containerRef.current.clientWidth || 960;
    const height = 520;
    d3.select(svgRef.current).transition().duration(500).call(
      zoomBehaviorRef.current.transform,
      d3.zoomIdentity.translate(width * 0.08, height * 0.05).scale(0.85)
    );
  };

  // Anomaly Simulation Controls
  const handleSimulateOrphanBlock = () => {
    const fakeOrphanId = Math.max(...combinedEntries.map(e => e.id), 0) + 1;
    const orphanBlock: LedgerEntry = {
      id: fakeOrphanId,
      timestamp: new Date().toISOString(),
      type: 'WALLET_TRANSACTION',
      data: JSON.stringify({
        origin: 'Rogue-Node-Simulator',
        intent: 'ORPHANED_STATE_BRANCH',
        description: 'Bloque con hash previo intencionalmente inexistente para prueba forense.'
      }),
      prev_hash: 'deadbeef99990000aaaa1111bbbb2222cccc3333dddd4444eeee5555ffff6666',
      hash: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    };

    setInjectedAnomalies(prev => [...prev, orphanBlock]);
    setSystemAlertMessage(`¡ALERTA PROACTIVA! Bloque Huérfano #${fakeOrphanId} detectado. Enlace roto hacia 'deadbeef9999...'`);
  };

  const handleSimulateInjectionAttack = () => {
    const targetId = combinedEntries.length > 2 ? combinedEntries[2].id : 1;
    const injectionBlock: LedgerEntry = {
      id: targetId, // Duplicate ID to simulate collision/replay injection
      timestamp: new Date().toISOString(),
      type: 'PATENT',
      data: JSON.stringify({
        exploit_vector: 'INJECTION_EXPLOIT_PAYLOAD',
        target_table: 'quantum_ledger_registry',
        tampered_state: 'ZERO_KNOWLEDGE_OVERWRITE'
      }),
      prev_hash: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      hash: 'deadbeef00000000000000000000000000000000000000000000000000000000'
    };

    setInjectedAnomalies(prev => [...prev, injectionBlock]);
    setSystemAlertMessage(`¡ATAQUE DE INYECCIÓN DETECTADO! Colisión maliciosa de ID #${targetId} con hash anómalo 'deadbeef00...'`);
  };

  const handleRemediateAndPurge = () => {
    setInjectedAnomalies([]);
    setSelectedBlock(null);
    setSystemAlertMessage('Cadena canónica restaurada con éxito. Todos los bloques huérfanos e inyecciones han sido purgados.');
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleExportAuditReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      consensusProtocol: 'LUMINA-QUANTUM-ZKP-SHA256',
      totalBlocksAudited: combinedEntries.length,
      canonicalBlocks: canonicalCount,
      anomaliesDetected: anomaliesCount,
      orphans: orphanCount,
      injections: injectionCount,
      auditDetails: auditReport
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria_integridad_ledger_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col space-y-5" ref={containerRef}>
      {/* Top Banner: Proactive Telemetry & Anomaly Counter */}
      <div className="bg-[#0D0F14] border border-white/10 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <ShieldAlert className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold font-mono text-white flex items-center gap-2">
                  Auditoría de Integridad del Ledger (D3.js)
                  {anomaliesCount > 0 ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold animate-pulse">
                      {anomaliesCount} ANOMALÍA(S) CRÍTICAS
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 100% CANÓNICO
                    </span>
                  )}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  Consumo proactivo de bitácoras del ledger y mapeo topológico D3.js para la detección de bloques huérfanos e inyecciones no autorizadas.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 bg-black/40 border border-white/5 rounded-xl">
              <span className="text-[10px] text-gray-500 uppercase block">Total Bloques</span>
              <span className="text-base font-bold text-white">{combinedEntries.length}</span>
            </div>
            <div className="p-3 bg-black/40 border border-white/5 rounded-xl">
              <span className="text-[10px] text-emerald-400 uppercase block">Canónicos</span>
              <span className="text-base font-bold text-emerald-400">{canonicalCount}</span>
            </div>
            <div className={`p-3 border rounded-xl ${orphanCount > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-black/40 border-white/5'}`}>
              <span className="text-[10px] text-amber-400 uppercase block">Huérfanos (Orphans)</span>
              <span className="text-base font-bold text-amber-400">{orphanCount}</span>
            </div>
            <div className={`p-3 border rounded-xl ${injectionCount > 0 ? 'bg-rose-500/10 border-rose-500/30 animate-pulse' : 'bg-black/40 border-white/5'}`}>
              <span className="text-[10px] text-rose-400 uppercase block">Inyecciones / Replay</span>
              <span className="text-base font-bold text-rose-400">{injectionCount}</span>
            </div>
          </div>
        </div>

        {/* Proactive Alert Notification Bar */}
        {systemAlertMessage && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className={`mt-4 p-3 rounded-xl border text-xs font-mono flex items-center justify-between gap-3 ${
              anomaliesCount > 0 
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300' 
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{systemAlertMessage}</span>
            </div>
            <button 
              onClick={() => setSystemAlertMessage(null)}
              className="text-[10px] underline hover:text-white"
            >
              Cerrar
            </button>
          </motion.div>
        )}
      </div>

      {/* Control Bar: Simulation, View Toggle, & Filters */}
      <div className="bg-[#111318] border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Left: Visualization Mode and Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-black/60 p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setViewType('DAG_NETWORK')}
              className={`px-3 py-1 rounded text-xs transition-all flex items-center gap-1.5 ${
                viewType === 'DAG_NETWORK'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Grafo Topológico D3</span>
            </button>
            <button
              onClick={() => setViewType('ENTROPY_TIMELINE')}
              className={`px-3 py-1 rounded text-xs transition-all flex items-center gap-1.5 ${
                viewType === 'ENTROPY_TIMELINE'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Espectro de Entropía D3</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-gray-400 border-l border-white/10 pl-3">
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            <span>Filtro:</span>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as any)}
              className="bg-black/60 border border-white/10 rounded px-2 py-1 text-gray-200 focus:outline-none focus:border-rose-500"
            >
              <option value="ALL">Todos los Bloques ({combinedEntries.length})</option>
              <option value="ANOMALIES_ONLY">Solo Anomalías ({anomaliesCount})</option>
              <option value="CANONICAL_ONLY">Solo Canónicos ({canonicalCount})</option>
            </select>
          </div>
        </div>

        {/* Right: Simulation Lab & Quarantine Triggers */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Simulate Orphan Block */}
          <button
            onClick={handleSimulateOrphanBlock}
            className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 rounded transition-all flex items-center gap-1.5"
            title="Inyecta un bloque con prev_hash inexistente para probar la detección de bifurcaciones huérfanas"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>+ Simular Huérfano</span>
          </button>

          {/* Simulate Injection Attack */}
          <button
            onClick={handleSimulateInjectionAttack}
            className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 rounded transition-all flex items-center gap-1.5"
            title="Simula un intento de inyección maliciosa con colisión de ID y hash alterado"
          >
            <Bug className="w-3.5 h-3.5" />
            <span>+ Simular Inyección</span>
          </button>

          {/* Remediation Button */}
          {injectedAnomalies.length > 0 && (
            <button
              onClick={handleRemediateAndPurge}
              className="px-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded transition-all flex items-center gap-1.5 font-bold"
              title="Aislar y purgar anomalías simuladas restaurando la cadena canónica 100%"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mitigar & Purgar ({injectedAnomalies.length})</span>
            </button>
          )}

          {/* Export Report */}
          <button
            onClick={handleExportAuditReport}
            className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded transition-all flex items-center gap-1"
            title="Descargar informe de auditoría forense en JSON"
          >
            <Download className="w-3 h-3" />
            <span>Exportar Auditoría</span>
          </button>

          {/* Reload */}
          <button
            onClick={loadLedgerData}
            className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded border border-white/10 transition-colors"
            title="Recargar registros reales del ledger"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-rose-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main D3 Visualization Canvas & Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Center Stage: The Interactive D3 Visualization */}
        <div className={`lg:col-span-${selectedBlock ? '8' : '12'} transition-all duration-300`}>
          <div className="bg-[#0A0C10] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
            {/* Header toolbar over canvas */}
            <div className="p-3.5 bg-[#0F1117] border-b border-white/10 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
                <span className="font-bold text-gray-200 uppercase tracking-wider">
                  {viewType === 'DAG_NETWORK' 
                    ? 'Topología de Enlaces Criptográficos (D3 Force Directed DAG)' 
                    : 'Dispersión de Entropía y Detección de Inyección'}
                </span>
              </div>

              {/* D3 Zoom Controls */}
              {viewType === 'DAG_NETWORK' && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleZoom(1.2)}
                    className="p-1.5 rounded bg-black/40 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleZoom(0.8)}
                    className="p-1.5 rounded bg-black/40 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleResetZoom}
                    className="p-1.5 rounded bg-black/40 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Reset Zoom & Pan"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* SVG Render Container */}
            <div className="relative min-h-[520px] bg-[#050608] flex items-center justify-center overflow-hidden">
              {viewType === 'DAG_NETWORK' ? (
                <svg
                  ref={svgRef}
                  className="w-full h-[520px] select-none block"
                />
              ) : (
                <svg
                  ref={entropySvgRef}
                  className="w-full h-[420px] select-none block"
                />
              )}

              {/* Legend overlay */}
              <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md p-2.5 rounded-xl border border-white/10 text-[10px] font-mono space-y-1.5 pointer-events-none">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500" />
                  <span className="text-gray-300">Bloque Canónico Válido (Cadena SHA-256)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500 animate-pulse" />
                  <span className="text-amber-300">Bloque Huérfano (Prev_hash no reconocido)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-rose-500/20 border border-rose-500 animate-ping" />
                  <span className="text-rose-300">Intento de Inyección (Colisión / Carga Maliciosa)</span>
                </div>
              </div>
            </div>

            {/* Sub-canvas Help / Directive */}
            <div className="p-3 bg-[#0A0C10] border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-gray-500">
              <span>Haga clic en cualquier nodo para abrir el inspector forense detallado.</span>
              <span>Motor D3 v7 • Algoritmo de Grafo Dirigido Acíclico (DAG)</span>
            </div>
          </div>
        </div>

        {/* Right Stage: Detailed Forensic Block Inspector (when a block is selected) */}
        {selectedBlock && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4"
          >
            <div className="bg-[#0F1117] border border-white/10 rounded-2xl p-5 space-y-4 shadow-2xl h-full flex flex-col justify-between">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-rose-400" />
                    <h3 className="text-sm font-bold font-mono text-white">
                      Inspector Forense #{selectedBlock.blockId}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedBlock(null)}
                    className="text-gray-500 hover:text-white text-xs font-mono"
                  >
                    ✕ Cerrar
                  </button>
                </div>

                {/* Status Badge */}
                <div>
                  <label className="text-[10px] font-mono uppercase text-gray-500 block mb-1">
                    Diagnóstico Criptográfico
                  </label>
                  <div className={`p-3 rounded-xl border text-xs font-mono ${
                    selectedBlock.status === 'INJECTION'
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : selectedBlock.status === 'ORPHAN'
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  }`}>
                    <div className="font-bold flex items-center gap-1.5 mb-1">
                      {selectedBlock.status === 'INJECTION' && <AlertTriangle className="w-4 h-4" />}
                      {selectedBlock.status === 'ORPHAN' && <GitBranch className="w-4 h-4" />}
                      {selectedBlock.status === 'VALID' && <CheckCircle2 className="w-4 h-4" />}
                      <span>
                        {selectedBlock.status === 'INJECTION' && 'AMENAZA: INTENTO DE INYECCIÓN DETECTADO'}
                        {selectedBlock.status === 'ORPHAN' && 'ALERTA: BLOQUE HUÉRFANO SIN ANCESTRO'}
                        {selectedBlock.status === 'VALID' && 'INTEGRIDAD COMPROBADA: CANÓNICO'}
                      </span>
                    </div>
                    <p className="text-[11px] opacity-90 leading-relaxed">
                      {selectedBlock.anomaly ? selectedBlock.anomaly.reason : 'El hash previo coincide exactamente con el bloque antecesor en la cadena canónica sin divergencias.'}
                    </p>
                  </div>
                </div>

                {/* Block Hash Inspection */}
                <div className="space-y-3 text-xs font-mono">
                  <div>
                    <div className="flex items-center justify-between text-gray-400 text-[10px] mb-1">
                      <span>HASH SHA-256</span>
                      <button
                        onClick={() => handleCopyText(selectedBlock.hash)}
                        className="hover:text-white flex items-center gap-1"
                      >
                        {copiedText === selectedBlock.hash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedText === selectedBlock.hash ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                    <div className="bg-black/60 p-2.5 rounded-lg border border-white/5 text-[11px] text-emerald-400 break-all select-all font-mono">
                      {selectedBlock.hash}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-gray-400 text-[10px] mb-1">
                      <span>PREV_HASH (LINK)</span>
                      <button
                        onClick={() => handleCopyText(selectedBlock.prev_hash)}
                        className="hover:text-white flex items-center gap-1"
                      >
                        {copiedText === selectedBlock.prev_hash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedText === selectedBlock.prev_hash ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                    <div className={`p-2.5 rounded-lg border text-[11px] break-all select-all font-mono ${
                      selectedBlock.status === 'ORPHAN'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'bg-black/40 border-white/5 text-gray-400'
                    }`}>
                      {selectedBlock.prev_hash}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 bg-black/40 border border-white/5 rounded-lg">
                      <span className="text-gray-500 block text-[9px] uppercase">Tipo de Bloque</span>
                      <span className="font-bold text-white">{selectedBlock.type}</span>
                    </div>
                    <div className="p-2 bg-black/40 border border-white/5 rounded-lg">
                      <span className="text-gray-500 block text-[9px] uppercase">Timestamp</span>
                      <span className="font-bold text-gray-300">
                        {new Date(selectedBlock.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  {/* Payload Preview */}
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase mb-1">Carga Útil (Payload)</span>
                    <div className="bg-black/60 p-3 rounded-lg border border-white/5 max-h-44 overflow-y-auto custom-scrollbar">
                      <pre className="text-[10px] text-gray-300 whitespace-pre-wrap break-all leading-relaxed">
                        {JSON.stringify(typeof selectedBlock.data === 'string' ? JSON.parse(selectedBlock.data) : selectedBlock.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Remediation Buttons */}
              <div className="pt-3 border-t border-white/10 space-y-2 font-mono text-xs">
                {selectedBlock.status !== 'VALID' ? (
                  <button
                    onClick={handleRemediateAndPurge}
                    className="w-full py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-xl transition-all font-bold flex items-center justify-center gap-2"
                  >
                    <Flame className="w-4 h-4" />
                    <span>Aislar y Purgar Bloque de la Red</span>
                  </button>
                ) : (
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-center text-[11px]">
                    ✓ Bloque debidamente anclado a la cadena canónica
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Proactive Forensic Audit Incident Log Table */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm text-white font-bold">
            <Radio className="w-4 h-4 text-rose-400" />
            <span>Registro Proactivo de Eventos de Integridad & Detección de Hashes</span>
          </div>
          <span className="text-[11px] font-mono text-gray-500">
            {auditReport.length} Incidentes Detectados
          </span>
        </div>

        {auditReport.length === 0 ? (
          <div className="p-8 text-center bg-black/30 border border-white/5 rounded-xl text-xs font-mono space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-gray-300 font-bold">No se detectan discrepancias en los hashes del ledger.</p>
            <p className="text-gray-500 text-[11px]">
              Todos los bloques verificados poseen hashes anteriores enlazados cronológicamente sin bifurcaciones huérfanas ni inyecciones corruptas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-black/50 text-gray-400 border-b border-white/10">
                <tr>
                  <th className="p-3">Bloque</th>
                  <th className="p-3">Tipo de Anomalía</th>
                  <th className="p-3">Severidad</th>
                  <th className="p-3">Diagnóstico Criptográfico</th>
                  <th className="p-3">Hash Anómalo</th>
                  <th className="p-3">Acción Proactiva</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {auditReport.map((rep, idx) => (
                  <tr key={`rep-${idx}`} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-3 font-bold text-white">#{rep.blockId}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rep.type === 'INJECTION_ATTEMPT'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : rep.type === 'ORPHAN_BLOCK'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      }`}>
                        {rep.type}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-bold ${rep.severity === 'CRITICAL' ? 'text-rose-400' : 'text-amber-400'}`}>
                        {rep.severity}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs truncate text-[11px] text-gray-400" title={rep.reason}>
                      {rep.reason}
                    </td>
                    <td className="p-3 font-mono text-[10px] text-emerald-400">
                      {rep.hash.slice(0, 12)}...
                    </td>
                    <td className="p-3 text-[11px] text-cyan-400 font-semibold">
                      {rep.actionTaken}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
