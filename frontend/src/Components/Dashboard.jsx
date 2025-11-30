import React from "react";
import axios from "axios";
import "leaflet/dist/leaflet.css"; 
import { MapContainer, TileLayer, CircleMarker, Tooltip as LeafletTooltip } from "react-leaflet";

import {
  PieChart,
  BarChart3,
  Globe,
  Calendar,
  TrendingUp,
  Activity,
  Clock,
  Zap,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  AlertTriangle,
  Shield,
  Info,
  X,
  Map as MapIcon,
  Maximize2,
  Filter,
  Briefcase
} from "lucide-react";

/* ---------------------------
   Helper: fetch wrapper
   --------------------------- */
async function fetchWithToken(url, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const merged = { ...opts, headers };
  return axios.get(url, merged);
}

/* ---------------------------
   Static Data: Country Coordinates
   --------------------------- */
const COUNTRY_COORDS = {
  US: [37.0902, -95.7129], CA: [56.1304, -106.3468], MX: [23.6345, -102.5528],
  BR: [-14.2350, -51.9253], AR: [-38.4161, -63.6167], CL: [-35.6751, -71.5430],
  GB: [55.3781, -3.4360], DE: [51.1657, 10.4515], FR: [46.2276, 2.2137],
  ES: [40.4637, -3.7492], IT: [41.8719, 12.5674], RU: [61.5240, 105.3188],
  CN: [35.8617, 104.1954], IN: [20.5937, 78.9629], JP: [36.2048, 138.2529],
  AU: [-25.2744, 133.7751], ZA: [-30.5595, 22.9375], EG: [26.8206, 30.8025],
  SA: [23.8859, 45.0792], AE: [23.4241, 53.8478], KR: [35.9078, 127.7669],
  NG: [9.0820, 8.6753], KE: [-0.0236, 37.9062], ID: [-0.7893, 113.9213],
  TR: [38.9637, 35.2433], IR: [32.4279, 53.6880], PK: [30.3753, 69.3451]
  // Add more ISO codes as needed
};

function getCoordsFromCountry(code) {
  if (!code || typeof code !== 'string') return [0, 0];
  const c = code.trim().toUpperCase();
  return COUNTRY_COORDS[c] || [20, 0]; 
}

function flagFromCountry(input) {
  if (!input || typeof input !== "string") return "🌐";
  const iso = input.trim();
  const code = iso.length === 2 ? iso.toUpperCase() : (iso.length > 2 ? iso.slice(0,2).toUpperCase() : iso.toUpperCase());
  if (code.length !== 2 || /[^A-Z]/.test(code)) return "🌐";
  const OFFSET = 0x1F1E6 - 65;
  const first = code.charCodeAt(0) + OFFSET;
  const second = code.charCodeAt(1) + OFFSET;
  return String.fromCodePoint(first, second);
}

/* ===========================
   UI Building Blocks
   =========================== */

function WidgetShell({ 
  title, 
  loading = false, 
  error = null, 
  children, 
  icon = null, 
  highlight = false, 
  summary = null, 
  badge = null,
  description = "No description available." 
}) {
  const [showInfo, setShowInfo] = React.useState(false);

  const borderClass = highlight 
    ? "border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]" 
    : "border-slate-800 hover:border-slate-700";

  return (
    <div className={`relative bg-slate-900/90 backdrop-blur-xl rounded-xl border ${borderClass} flex flex-col h-full w-full transition-all duration-300 group overflow-hidden`}>
      {/* Header */}
      <div className="p-5 border-b border-slate-800/60 flex items-start justify-between bg-slate-900/50">
        <div className="flex gap-4">
          <div className={`mt-0.5 p-2.5 rounded-lg h-fit ${highlight ? 'bg-cyan-500/10 text-cyan-400' : 'bg-slate-800/80 text-slate-400'}`}>
            {icon ? React.cloneElement(icon, { size: 20 }) : <BarChart3 size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-slate-100 text-lg tracking-tight leading-none">{title}</h3>
              {badge}
            </div>
            {summary && <p className="text-xs text-slate-400 mt-1.5 font-medium">{summary}</p>}
          </div>
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="p-1.5 rounded-md text-slate-500 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
            title="Show Info"
          >
            <Info size={18} />
          </button>

          {loading && <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />}
          {error && <AlertTriangle className="w-4 h-4 text-red-500" />}
          {!loading && !error && <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />}
        </div>
      </div>

      {/* Info Overlay */}
      {showInfo && (
        <div className="absolute inset-0 z-[1000] bg-slate-950/95 backdrop-blur-sm p-8 flex flex-col justify-center items-center text-center animate-in fade-in zoom-in-95 duration-200">
          <button 
            onClick={() => setShowInfo(false)}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/50 rounded-full"
          >
            <X size={20} />
          </button>
          <div className="mb-6 p-4 bg-slate-800 rounded-full text-cyan-400 border border-slate-700">
            <Info size={32} />
          </div>
          <h4 className="text-xl font-bold text-white mb-3">{title}</h4>
          <p className="text-slate-300 text-base leading-relaxed max-w-md">
            {description}
          </p>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col min-h-0 relative">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-slate-900/50 z-10">
             <RefreshCw className="w-8 h-8 animate-spin text-cyan-500" />
             <span className="text-xs text-cyan-500/80 uppercase tracking-widest font-semibold">Syncing Data...</span>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-center max-w-xs">
              <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-3" />
              <p className="text-sm text-red-200 font-medium">{String(error)}</p>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color = "slate", highlight = false }) {
  const colors = {
    slate: "bg-slate-800/40 border-slate-700/50 text-slate-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    blue: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    amber: "bg-amber-500/10 border-amber-500/20 text-amber-400"
  };

  return (
    <div className={`rounded-xl border p-4 flex flex-col justify-between h-full min-h-[100px] ${colors[color]} ${highlight ? 'ring-1 ring-emerald-500/30 shadow-lg shadow-emerald-900/20' : ''}`}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">{label}</span>
        <span className="opacity-80 scale-110">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight truncate">
        {value}
      </div>
    </div>
  );
}

function CompactStat({ label, value, accent = false }) {
  return (
    <div className={`px-3 py-3 rounded-lg border text-center flex-1 ${accent ? 'bg-cyan-950/40 border-cyan-500/30' : 'bg-slate-800/40 border-slate-700/40'}`}>
      <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">{label}</div>
      <div className={`text-xl font-bold ${accent ? 'text-cyan-400' : 'text-slate-200'}`}>{value}</div>
    </div>
  );
}

function StatusBadge({ label, color = "blue" }) {
  const styles = {
    emerald: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    blue: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    amber: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    red: "text-red-400 bg-red-400/10 border-red-400/20"
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${styles[color]} uppercase tracking-wider`}>
      {label}
    </span>
  );
}

function TrendBadge({ trend }) {
  if (trend === "up") return <StatusBadge label="High Activity" color="red" />;
  if (trend === "down") return <StatusBadge label="Cooling Down" color="emerald" />;
  return <StatusBadge label="Stable" color="blue" />;
}

/* ===========================
   Widget Components
   =========================== */

/* --- 1. Real World Map (Leaflet) --- */
function RealWorldMap({ baseUrl = "http://localhost:5000", range = 30, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, rows: [] });

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, rows: [] });
      try {
        const params = { range };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/heatmap`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        setState({ loading: false, error: null, rows: Array.isArray(res.data) ? res.data : [] });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("RealWorldMap:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", rows: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, filterType]);

  const { loading, error, rows } = state;
  if (loading) return <WidgetShell title="Global Incident Map" loading icon={<MapIcon />} description={description} />;
  if (error) return <WidgetShell title="Global Incident Map" error={error} icon={<MapIcon />} description={description} />;

  const total = rows.reduce((acc, r) => acc + (r.incidentCount || 0), 0);
  const max = Math.max(...rows.map(r => r.incidentCount || 0), 1);

  return (
    <WidgetShell 
      title="Global Incident Map" 
      icon={<MapIcon />} 
      summary={`${rows.length} affected countries • ${total} total events`}
      description={description}
    >
      <div className="h-full w-full rounded-xl overflow-hidden border border-slate-700/50 relative z-0">
        <MapContainer 
          center={[20, 0]} 
          zoom={2} 
          scrollWheelZoom={true} 
          style={{ height: '100%', width: '100%', background: '#0f172a' }}
          attributionControl={false}
        >
          {/* Dark Matter Tiles */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap &copy; CARTO'
          />
          {rows.map((r, idx) => {
            const countryCode = r.countryCode || r.iso2 || r.country;
            const safeCode = typeof countryCode === 'string' ? countryCode : String(countryCode || "");
            const coords = getCoordsFromCountry(safeCode);
            const count = r.incidentCount || 0;
            const size = Math.max(5, Math.min(30, (count / max) * 40)); 
            const color = count > (max * 0.7) ? "#ef4444" : count > (max * 0.3) ? "#f59e0b" : "#06b6d4";

            if (coords[0] === 0 && coords[1] === 0) return null;

            return (
              <CircleMarker 
                key={idx} 
                center={coords} 
                pathOptions={{ color: color, fillColor: color, fillOpacity: 0.6, weight: 1 }} 
                radius={size}
              >
                <LeafletTooltip direction="top" offset={[0, -10]} opacity={1}>
                  <div className="text-center">
                    <strong className="text-sm">{r.country}</strong><br/>
                    <span className="text-xs">{count} Incidents</span>
                  </div>
                </LeafletTooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </WidgetShell>
  );
}

/* --- 2. Type Trends (Smart Graphs + Expand) --- */
function TypeTrends({ baseUrl = "http://localhost:5000", range = 90, topN = 4, highlight = false, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, rows: [] });
  const [selectedTrend, setSelectedTrend] = React.useState(null);

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, rows: [] });
      try {
        const params = { range };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/trends/types`, {
          params,
          timeout: 20000,
          cancelToken: source.token
        });
        if (!mounted) return;
        setState({ loading: false, error: null, rows: Array.isArray(res.data) ? res.data : [] });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("TypeTrends:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", rows: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, filterType]);

  const { loading, error, rows } = state;
  if (loading) return <WidgetShell title="Incident Type Trends" loading icon={<Zap />} highlight={highlight} description={description} />;
  if (error) return <WidgetShell title="Incident Type Trends" error={error} icon={<Zap />} highlight={highlight} description={description} />;

  const weeks = Array.from(new Set(rows.map(r => r.week))).sort();
  const map = {};
  rows.forEach(r => {
    const t = r.incidentType || r.incident_type || "Unknown";
    if (!map[t]) map[t] = {};
    map[t][r.week] = (map[t][r.week] || 0) + (r.count || 0);
  });
  const totals = Object.keys(map).map(t => ({ 
    type: t, 
    total: Object.values(map[t]).reduce((s, v) => s + v, 0), 
    series: weeks.map(w => ({ week: w, count: map[t][w] || 0 })) 
  }));
  totals.sort((a, b) => b.total - a.total);
  const top = totals.slice(0, topN);
  const colors = ['#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899', '#10b981'];

  return (
    <WidgetShell 
      title="Incident Type Trends" 
      icon={<Zap />} 
      highlight={highlight}
      summary={`Top ${topN} types detected over ${range} days`}
      description={description}
    >
      <div className="relative h-full">
        {selectedTrend && (
          <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md rounded-lg p-6 flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-slate-800">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-white">{selectedTrend.type}</h3>
                <p className="text-slate-400 text-sm">Detailed trend analysis view</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); setSelectedTrend(null); }} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-white transition-colors"><X size={24} /></button>
            </div>
            <div className="flex-1 w-full bg-slate-900/50 rounded-xl border border-slate-800 p-6 relative flex items-center justify-center">
               <div className="absolute top-4 right-4 bg-slate-800/90 px-4 py-2 rounded-lg border border-slate-700 text-white font-bold shadow-lg z-10">Total Events: {selectedTrend.total}</div>
               <SmartTrendGraph points={selectedTrend.series} color="#22d3ee" height={350} />
            </div>
          </div>
        )}
        <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
          {top.length === 0 ? (
            <div className="text-slate-500 text-sm flex items-center justify-center h-full">No trend data available</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              {top.map((t, i) => (
                <div key={t.type} onClick={() => setSelectedTrend(t)} className="bg-slate-950/40 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 hover:bg-slate-900/60 transition-all cursor-pointer flex flex-col justify-between h-full min-h-[220px] group relative">
                  <div className="absolute top-3 right-3 text-slate-600 group-hover:text-cyan-400 transition-colors opacity-0 group-hover:opacity-100"><Maximize2 size={16} /></div>
                  <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full flex-shrink-0 shadow-[0_0_12px_currentColor]" style={{ color: colors[i % colors.length], backgroundColor: colors[i % colors.length] }} />
                        <div className="min-w-0">
                          <span className="text-lg font-bold text-slate-100 block truncate max-w-[200px]" title={t.type}>{t.type}</span>
                          <span className="text-[11px] text-slate-500 uppercase tracking-wider group-hover:text-cyan-300 transition-colors">Click to expand</span>
                        </div>
                      </div>
                      <span className="text-3xl font-bold text-white pr-6">{t.total}</span>
                  </div>
                  <div className="h-32 w-full opacity-90 mt-auto pointer-events-none">
                    <SmartTrendGraph points={t.series} color={colors[i % colors.length]} height={128} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WidgetShell>
  );
}

function SmartTrendGraph({ points = [], color = "#22d3ee", height = 120 }) {
  const [activeIndex, setActiveIndex] = React.useState(null);
  if (!points || points.length < 2) return null;

  const values = points.map(p => p.count || 0);
  const maxVal = Math.max(...values, 1);
  const currentVal = values[values.length - 1];
  const startVal = values[0];
  const sum = values.reduce((a, b) => a + b, 0);
  const avgVal = Math.round(sum / values.length) || 0;
  
  // Format dates
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? dateStr : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  };

  const peakIndex = values.indexOf(maxVal);
  const rawPeakDate = points[peakIndex].week || "Unknown";
  const peakDate = formatDate(rawPeakDate);
  const diff = currentVal - startVal;
  const isUp = diff > 0;

  const viewBoxW = 300; 
  const viewBoxH = 100;
  const paddingX = 15; 
  const paddingY = 20; 

  const getX = (index) => paddingX + (index / (points.length - 1)) * (viewBoxW - (paddingX * 2));
  const getY = (val) => viewBoxH - paddingY - ((val / maxVal) * (viewBoxH - (paddingY * 2)));
  const thresholdY = getY(avgVal);

  const d = points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(p.count || 0)}`).join(" ");
  const fillD = `${d} L ${getX(points.length - 1)} ${viewBoxH} L ${getX(0)} ${viewBoxH} Z`;

  return (
    <div className="w-full h-full flex flex-col justify-between group/graph">
      <div className="flex-1 w-full relative min-h-0">
        <svg viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`grad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.4" />
              <stop offset="100%" stopColor={color} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <line x1={paddingX} y1={thresholdY} x2={viewBoxW - paddingX} y2={thresholdY} stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <path d={fillD} fill={`url(#grad-${color.replace('#','')})`} />
          <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          
          {points.map((p, i) => {
             const stepX = (viewBoxW - (paddingX * 2)) / (points.length - 1);
             return (
               <rect key={i} x={getX(i) - (stepX / 2)} y={0} width={stepX} height={viewBoxH} fill="transparent"
                 onMouseEnter={() => setActiveIndex(i)} onMouseLeave={() => setActiveIndex(null)} style={{ cursor: 'crosshair' }} />
             )
          })}

          {activeIndex !== null && (
            <g>
              <line x1={getX(activeIndex)} y1={paddingY} x2={getX(activeIndex)} y2={viewBoxH} stroke="white" strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
              <circle cx={getX(activeIndex)} cy={getY(values[activeIndex])} r="4" fill={color} stroke="white" strokeWidth="2" />
              <rect x={getX(activeIndex) - 25} y={getY(values[activeIndex]) - 25} width="50" height="18" rx="4" fill="#0f172a" stroke={color} strokeWidth="1" />
              <text x={getX(activeIndex)} y={getY(values[activeIndex]) - 13} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" dominantBaseline="middle">{values[activeIndex]}</text>
            </g>
          )}
          {activeIndex === null && (
            <circle cx={getX(peakIndex)} cy={getY(maxVal)} r="3" fill="#fff" stroke={color} strokeWidth="2" />
          )}
        </svg>
      </div>
      <div className="mt-2 pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
        <span className="text-slate-500">Peak: <span className="text-slate-300">{peakDate}</span></span>
        <span className={`font-bold flex items-center gap-1 ${isUp ? 'text-red-400' : 'text-emerald-400'}`}>
          {isUp ? <TrendingUp size={14}/> : <Activity size={14}/>} {isUp ? `+${diff}` : diff}
        </span>
      </div>
    </div>
  );
}

function ResolutionMetrics({ baseUrl = "http://localhost:5000", range = 30, highlight = false, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, data: null });

  React.useEffect(() => {
    const source = axios.CancelToken.source();
    let mounted = true;
    (async () => {
      setState({ loading: true, error: null, data: null });
      try {
        const params = { range };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/resolution`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        setState({ loading: false, error: null, data: res.data });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("ResolutionMetrics:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", data: null });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, filterType]);

  const { loading, error, data } = state;
  if (loading) return <WidgetShell title="Resolution Performance" loading icon={<CheckCircle2 />} highlight={highlight} description={description} />;
  if (error) return <WidgetShell title="Resolution Performance" error={error} icon={<CheckCircle2 />} highlight={highlight} description={description} />;

  const total = data?.totalIncidents ?? 0;
  const resolved = data?.resolvedIncidents ?? 0;
  const rate = data?.resolutionRate ?? "0%";
  const avgDays = data?.avgResolutionDays ?? null;
  const percent = total ? Math.round((resolved / total) * 100) : 0;
  const status = percent >= 80 ? "excellent" : percent >= 60 ? "good" : percent >= 40 ? "warning" : "critical";
  const currentStatus = {
    excellent: { color: "emerald", label: "Excellent" },
    good: { color: "blue", label: "Good" },
    warning: { color: "amber", label: "Needs Attention" },
    critical: { color: "red", label: "Critical" }
  }[status];

  return (
    <WidgetShell 
      title="Resolution Performance" 
      icon={<CheckCircle2 />} 
      highlight={highlight}
      summary="Efficiency of incident closure"
      badge={<StatusBadge label={currentStatus.label} color={currentStatus.color} />}
      description={description}
    >
      <div className="flex flex-col h-full gap-5">
        <div className="grid grid-cols-3 gap-3">
          <MetricCard label="Total" value={total} icon="📊" color="slate" />
          <MetricCard label="Resolved" value={resolved} icon="✓" color="emerald" highlight />
          <MetricCard label="Rate" value={rate} icon="📈" color="blue" />
        </div>
        <div className="flex-1 flex flex-col justify-end bg-slate-950/30 rounded-xl p-5 border border-slate-800">
          <div className="flex justify-between items-end mb-3">
             <div><span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Completion</span><div className="text-3xl font-bold text-white mt-1">{percent}%</div></div>
             <div className="text-right"><span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Avg Time</span><div className="text-2xl font-bold text-white mt-1">{avgDays !== null ? avgDays : "—"} <span className="text-sm font-normal text-slate-500">days</span></div></div>
          </div>
          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden"><div style={{ width: `${percent}%` }} className={`h-full bg-${currentStatus.color}-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000 ease-out`}/></div>
        </div>
      </div>
    </WidgetShell>
  );
}

function VelocityMetrics({ baseUrl = "http://localhost:5000", range = 30, highlight = false, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, data: null });

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, data: null });
      try {
        const params = { range };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/velocity`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        setState({ loading: false, error: null, data: res.data });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("VelocityMetrics:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", data: null });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, filterType]);

  const { loading, error, data } = state;
  if (loading) return <WidgetShell title="Incident Velocity" loading icon={<Activity />} highlight={highlight} description={description} />;
  if (error) return <WidgetShell title="Incident Velocity" error={error} icon={<Activity />} highlight={highlight} description={description} />;

  const daily = Array.isArray(data?.dailyVelocity) ? data.dailyVelocity : [];
  const avg = data?.avgIncidentsPerDay ?? "0";
  const totalIncidents = data?.totalIncidents ?? 0;
  const mostRecent = daily.length ? daily[daily.length - 1].count : 0;
  const trend = mostRecent > parseFloat(avg) ? "up" : "down";

  return (
    <WidgetShell 
      title="Incident Velocity" 
      icon={<Activity />} 
      highlight={highlight}
      summary={`Avg: ${avg}/day`}
      badge={<TrendBadge trend={trend} />}
      description={description}
    >
      <div className="flex flex-col h-full gap-5">
        <div className="flex-1 min-h-[140px] bg-slate-950/30 border border-slate-800 rounded-xl p-4 flex flex-col justify-end relative group">
           <MiniBars series={daily} height="100%" color="#06b6d4" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <CompactStat label="Total" value={totalIncidents} />
          <CompactStat label="Range" value={`${range}d`} />
          <CompactStat label="Latest" value={mostRecent} accent />
        </div>
      </div>
    </WidgetShell>
  );
}

function MiniBars({ series = [], height = 120, color = "#60A5FA" }) {
  const [hoveredData, setHoveredData] = React.useState(null);
  if (!series.length) return <div className="text-slate-500 text-xs flex items-center justify-center h-full">No data available</div>;
  const max = Math.max(...series.map(s => s.count || 0), 1);
  return (
    <div className="w-full h-full flex flex-col relative">
      <div className="absolute top-0 right-0 text-right pointer-events-none z-10 h-6">
        {hoveredData ? (
          <div className="animate-in fade-in slide-in-from-bottom-1 duration-200">
            <span className="text-xs text-slate-400 mr-2 font-mono">{hoveredData.date || hoveredData.day}</span>
            <span className="text-sm font-bold text-white bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700 shadow-sm">{hoveredData.count} Events</span>
          </div>
        ) : (
          <div className="text-xs text-slate-600 font-medium italic opacity-50">Hover bars for details</div>
        )}
      </div>
      <div className="flex items-end gap-1.5 w-full h-full mt-6">
        {series.map((d, i) => {
          const pct = (d.count / max) * 100;
          const isHovered = hoveredData === d;
          return (
            <div key={i} className="flex-1 relative flex flex-col justify-end h-full group" onMouseEnter={() => setHoveredData(d)} onMouseLeave={() => setHoveredData(null)}>
              <div className={`w-full rounded-t-sm transition-all duration-200 min-w-[4px] cursor-pointer ${isHovered ? 'bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.8)] opacity-100 scale-y-105' : 'bg-cyan-500/40 opacity-80 hover:bg-cyan-400'}`} style={{ height: `${Math.max(5, pct)}%` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusPieChart({ baseUrl = "http://localhost:5000", highlight = false, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, breakdown: [], total: 0 });

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      try {
        const params = {};
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/status`, {
          params,
          timeout: 15000,
          cancelToken: source.token
        });
        if (!mounted) return;
        setState({ loading: false, error: null, breakdown: res.data.breakdown || [], total: res.data.total || 0 });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("StatusPieChart:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", breakdown: [], total: 0 });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, filterType]);

  const { loading, error, breakdown, total } = state;
  if (loading) return <WidgetShell title="Status Distribution" loading icon={<PieChart />} highlight={highlight} description={description} />;
  if (error) return <WidgetShell title="Status Distribution" error={error} icon={<PieChart />} highlight={highlight} description={description} />;

  const radius = 70; const circumference = 2 * Math.PI * radius; let cumulative = 0;
  const segments = breakdown.map((b) => {
    const pct = total ? (b.count / total) : 0; const dash = pct * circumference;
    const seg = { ...b, dash, gap: circumference - dash, offset: cumulative, pct: Math.round(pct * 100) };
    cumulative -= dash;
    return seg;
  });
  const COLORS = { Open: "#f59e0b", Investigating: "#3b82f6", Resolved: "#10b981", Closed: "#6b7280", Unknown: "#64748b" };

  return (
    <WidgetShell title="Status Distribution" icon={<PieChart />} highlight={highlight} summary="Lifecycle breakdown" description={description}>
      <div className="flex flex-col sm:flex-row items-center gap-8 h-full justify-center px-4">
        <div className="relative w-48 h-48 flex-shrink-0">
            <svg width="100%" height="100%" viewBox="0 0 180 180" className="transform -rotate-90 filter drop-shadow-xl">
              <circle r={radius} cx="90" cy="90" fill="none" stroke="#1e293b" strokeWidth="22" />
              {segments.map((s, i) => (
                <circle key={i} r={radius} cx="90" cy="90" fill="none" stroke={COLORS[s.status] || COLORS.Unknown} strokeWidth="22" strokeDasharray={`${s.dash} ${s.gap}`} strokeDashoffset={s.offset} className="transition-all duration-500 ease-out hover:opacity-80" />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-white tracking-tighter">{total}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Total</span>
            </div>
        </div>
        <div className="flex-1 w-full overflow-y-auto pr-2 custom-scrollbar h-48">
          <div className="space-y-2">
            {breakdown.map((b) => {
              const pct = total ? Math.round((b.count / total) * 100) : 0;
              return (
                <div key={b.status} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-800">
                  <div className="flex items-center gap-3"><div style={{ background: COLORS[b.status] || COLORS.Unknown }} className="w-3 h-3 rounded-full shadow-sm" /><span className="text-slate-300 font-medium">{b.status}</span></div>
                  <div className="flex items-center gap-3"><span className="text-white font-bold">{b.count}</span><span className="text-slate-500 text-xs w-8 text-right font-mono">{pct}%</span></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

function CategoryDistribution({ baseUrl = "http://localhost:5000", limit = 8, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, items: [] });

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, items: [] });
      try {
        const params = { limit };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/categories`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        setState({ loading: false, error: null, items: Array.isArray(res.data) ? res.data : [] });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("CategoryDistribution:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", items: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, limit, filterType]);

  const { loading, error, items } = state;
  if (loading) return <WidgetShell title="Top Categories" loading icon={<TrendingUp />} description={description} />;
  if (error) return <WidgetShell title="Top Categories" error={error} icon={<TrendingUp />} description={description} />;

  const maxCount = items.length ? Math.max(...items.map(i => i.count || 0)) : 1;
  const colors = ['bg-cyan-500', 'bg-blue-500', 'bg-violet-500', 'bg-fuchsia-500', 'bg-amber-500', 'bg-emerald-500'];

  return (
    <WidgetShell title="Top Categories" icon={<TrendingUp />} summary={`Top ${items.length} categories`} description={description}>
      <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {items.map((it, idx) => {
            const pct = maxCount ? Math.round((it.count / maxCount) * 100) : 0;
            const colorClass = colors[idx % colors.length];
            return (
              <div key={`${it.category}-${idx}`} className="group relative">
                <div className="flex justify-between items-end mb-2">
                  <div className="flex items-center gap-2 overflow-hidden"><span className="text-[10px] font-mono text-slate-500 flex-shrink-0 bg-slate-900 px-1 rounded">0{idx + 1}</span><span className="text-sm font-semibold text-slate-200 truncate" title={it.category || "Unknown"}>{it.category || "Unknown"}</span></div>
                  <span className="text-sm font-bold text-white flex-shrink-0 ml-2">{it.count}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div style={{ width: `${pct}%` }} className={`h-full ${colorClass} rounded-full opacity-80 group-hover:opacity-100 transition-all duration-500`} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </WidgetShell>
  );
}

function MoMGrowth({ baseUrl = "http://localhost:5000", months = 6, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, rows: [] });

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, rows: [] });
      try {
        const params = { months };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/growth`, {
          params,
          timeout: 15000,
          cancelToken: source.token
        });
        if (!mounted) return;
        setState({ loading: false, error: null, rows: Array.isArray(res.data) ? res.data : [] });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("MoMGrowth:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", rows: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, months, filterType]);

  const { loading, error, rows } = state;
  if (loading) return <WidgetShell title="Monthly Trends" loading icon={<Calendar />} description={description} />;
  if (error) return <WidgetShell title="Monthly Trends" error={error} icon={<Calendar />} description={description} />;

  const max = Math.max(...rows.map(r => r.count), 1);

  return (
    <WidgetShell title="Monthly Trends" icon={<Calendar />} summary="Month-over-month growth" description={description}>
      <div className="flex flex-col h-full gap-4">
        <div className="h-40 flex items-end justify-between gap-3 px-2 pb-2 border-b border-slate-800">
          {rows.map((r) => {
             const h = max ? (r.count / max) * 100 : 0;
             const isGrowth = r.growth && !r.growth.startsWith("-");
             return (
               <div key={r.month} className="flex-1 flex flex-col justify-end items-center group h-full">
                 <div className={`w-full rounded-t-sm opacity-70 group-hover:opacity-100 transition-all duration-300 ${isGrowth ? 'bg-emerald-500' : 'bg-red-500'} hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]`} style={{ height: `${Math.max(5, h)}%` }} />
                 <span className="text-[10px] text-slate-500 mt-2 font-mono uppercase">{r.month.slice(0,3)}</span>
               </div>
             )
          })}
        </div>
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-1">
            {rows.map((r) => {
              const isGrowth = r.growth && !r.growth.startsWith("-");
              return (
                <div key={r.month} className="flex justify-between items-center text-sm p-2 hover:bg-slate-800/30 rounded border border-transparent hover:border-slate-800/50">
                   <span className="text-slate-300">{r.month}</span>
                   <div className="flex items-center gap-3"><span className="text-white font-mono">{r.count}</span><span className={`text-xs font-bold w-14 text-right ${isGrowth ? 'text-emerald-400' : 'text-red-400'}`}>{r.growth || "—"}</span></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

function GeographicList({ baseUrl = "http://localhost:5000", range = 30, limit = 8, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, rows: [] });
  const [expanded, setExpanded] = React.useState({});

  React.useEffect(() => {
    let mounted = true;
    const source = axios.CancelToken.source();
    (async () => {
      setState({ loading: true, error: null, rows: [] });
      try {
        const params = { range };
        if (filterType) params.type = filterType;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/heatmap`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        const arr = Array.isArray(res.data) ? res.data.slice(0, limit) : [];
        arr.sort((a,b) => (b.incidentCount || 0) - (a.incidentCount || 0));
        setState({ loading: false, error: null, rows: arr });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("GeographicList:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", rows: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, limit, filterType]);

  const { loading, error, rows } = state;
  if (loading) return <WidgetShell title="Geographic List" loading icon={<Globe />} description={description} />;
  if (error) return <WidgetShell title="Geographic List" error={error} icon={<Globe />} description={description} />;

  const max = rows.length ? Math.max(...rows.map(r => r.incidentCount || 0)) : 1;

  return (
    <WidgetShell title="Geographic List" icon={<Globe />} summary={`${rows.length} active regions`} description={description}>
      <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
        <div className="space-y-3">
          {rows.length === 0 ? <div className="text-slate-400 text-sm text-center py-10">No geographic data</div> : rows.map((r, idx) => {
              const pct = max ? Math.round((r.incidentCount / max) * 100) : 0;
              const isOpen = !!expanded[idx];
              const safeCode = typeof (r.countryCode || r.iso2 || r.country) === 'string' ? (r.countryCode || r.iso2 || r.country) : "";
              return (
                <div key={`${r.country || 'unknown'}-${idx}`} className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center text-lg bg-slate-900 rounded font-bold text-slate-300">{safeCode.slice(0, 2).toUpperCase()}</div>
                    <div className="flex-1 min-w-0">
                       <div className="flex justify-between items-center mb-1"><div className="font-semibold text-slate-200 truncate pr-2">{r.country || "Unknown"}</div><div className="font-bold text-white">{r.incidentCount}</div></div>
                       <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden flex items-center"><div style={{ width: `${pct}%` }} className="h-full bg-cyan-500 rounded-full" /></div>
                    </div>
                    <button onClick={() => setExpanded(prev => ({ ...prev, [idx]: !prev[idx] }))} className="ml-2 text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-700/50 rounded">{isOpen ? "Hide" : "View"}</button>
                  </div>
                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-slate-700/50 text-xs">
                       <div className="grid grid-cols-2 gap-4 mb-3">
                          <div><span className="text-slate-500 block mb-1">Top City</span><span className="text-slate-300">{r.topCities && r.topCities[0] ? `${r.topCities[0].city} (${r.topCities[0].count})` : "N/A"}</span></div>
                          <div><span className="text-slate-500 block mb-1">Categories</span><span className="text-slate-300">{r.uniqueCategories || 0}</span></div>
                       </div>
                       {Array.isArray(r.history) && r.history.length > 0 && <div className="h-8 w-full opacity-70"><TinySparkline points={r.history} width={300} height={32} /></div>}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </WidgetShell>
  );
}
/* --- UPDATED WIDGET: Sector Analysis (With Dropdown Filters) --- */
function SectorAnalysis({ baseUrl = "http://localhost:5000", range = 30, filterType, description }) {
  const [state, setState] = React.useState({ loading: true, error: null, data: [] });
  
  // Local state for the widget-specific dropdowns
  const [localSector, setLocalSector] = React.useState("All");
  const [localType, setLocalType] = React.useState("All");

  // Hardcoded lists for dropdowns (You can also fetch these dynamically if you have an API for it)
  const availableSectors = ["All", "Finance", "Health", "Education", "Government", "Transportation", "Civil service \/ administration", "Energy"];
  const availableTypes = ["All", "Disruption", "Hijacking without missuse", "Data Theft", "Ransomware", "Social Engineering", "Data Leak"];

  React.useEffect(() => {
    // If the Global Dashboard Filter (filterType) changes, sync our local one to it
    if (filterType) setLocalType(filterType);
  }, [filterType]);

  React.useEffect(() => {
    const source = axios.CancelToken.source();
    let mounted = true;
    (async () => {
      setState({ loading: true, error: null, data: [] });
      try {
        // Build params: merge global range with local dropdown selections
        const params = { range };
        
        // If local dropdown is not "All", use it. Otherwise fall back to global filterType if exists.
        if (localType !== "All") params.type = localType; 
        else if (filterType) params.type = filterType;

        if (localSector !== "All") params.sector = localSector;

        const res = await fetchWithToken(`${baseUrl.replace(/\/$/, "")}/api/incidents/kpi/sector-attacks`, {
          params,
          timeout: 15000,
          cancelToken: source.token,
        });
        if (!mounted) return;
        setState({ loading: false, error: null, data: res.data || [] });
      } catch (err) {
        if (!mounted) return;
        if (!axios.isCancel(err)) console.error("SectorAnalysis:", err);
        setState({ loading: false, error: err.response?.data?.message || err.message || "Error", data: [] });
      }
    })();
    return () => { mounted = false; source.cancel("unmount"); };
  }, [baseUrl, range, filterType, localSector, localType]); // Re-run when dropdowns change

  const { loading, error, data } = state;
  if (loading) return <WidgetShell title="Sector Analysis" loading icon={<Briefcase />} description={description} />;
  if (error) return <WidgetShell title="Sector Analysis" error={error} icon={<Briefcase />} description={description} />;

  const topSectors = data; // Show all returned (API usually limits or we scroll)

  return (
    <WidgetShell 
      title="Sector Analysis" 
      icon={<Briefcase />} 
      // We remove the static summary and put controls in the body or header
      summary={localSector !== "All" ? `Focus: ${localSector}` : "Top Targeted Industries"} 
      description={description}
    >
      <div className="flex flex-col h-full overflow-hidden">
        
        {/* --- FILTERS BAR --- */}
        <div className="flex gap-2 mb-4">
          {/* Sector Dropdown */}
          <div className="relative flex-1">
            <select 
              value={localSector}
              onChange={(e) => setLocalSector(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer hover:bg-slate-800 transition-colors"
            >
              {availableSectors.map(s => <option key={s} value={s}>{s === "All" ? "All Sectors" : s}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
          </div>

          {/* Attack Type Dropdown */}
          <div className="relative flex-1">
            <select 
              value={localType}
              onChange={(e) => setLocalType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer hover:bg-slate-800 transition-colors"
            >
              {availableTypes.map(t => <option key={t} value={t}>{t === "All" ? "All Types" : t}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
          </div>
        </div>

        {/* --- LIST AREA --- */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-4">
          {topSectors.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-sm border-2 border-dashed border-slate-800 rounded-xl">
              <span>No data matches filters</span>
              <button onClick={() => {setLocalSector("All"); setLocalType("All")}} className="mt-2 text-cyan-400 text-xs hover:underline">Reset Filters</button>
            </div>
          ) : (
            topSectors.map((sector, i) => (
              <div key={i} className="bg-slate-950/30 border border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-colors">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-bold text-white truncate max-w-[70%]">{sector.sector}</span>
                  <span className="text-xs font-mono text-cyan-400 bg-cyan-950/30 px-2 py-1 rounded border border-cyan-900/50">
                    {sector.totalAttacks} Events
                  </span>
                </div>
                
                {/* Stacked Bar */}
                <div className="flex h-2 rounded-full overflow-hidden w-full bg-slate-800">
                  {sector.breakdown.map((type, ti) => {
                    // Limit bar segments to top 4 to avoid clutter
                    if (ti > 3) return null; 
                    const width = (type.count / sector.totalAttacks) * 100;
                    const colors = ['bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];
                    return (
                      <div 
                        key={ti} 
                        style={{ width: `${width}%` }} 
                        className={`${colors[ti % 4]} hover:opacity-80 transition-opacity`}
                        title={`${type.type}: ${type.count}`}
                      />
                    );
                  })}
                </div>
                
                {/* Legend */}
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-400">
                  {sector.breakdown.slice(0, 3).map((type, ti) => {
                     const colors = ['text-red-400', 'text-amber-400', 'text-blue-400'];
                     return (
                       <span key={ti} className="flex items-center gap-1">
                         <div className={`w-1.5 h-1.5 rounded-full ${colors[ti % 3].replace('text', 'bg')}`} />
                         <span className="truncate max-w-[100px]">{type.type}: <span className="text-slate-300">{type.count}</span></span>
                       </span>
                     )
                  })}
                  {sector.breakdown.length > 3 && <span className="text-slate-600">+{sector.breakdown.length - 3} more</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </WidgetShell>
  );
}
/* ===========================
   Main Dashboard Layout
   =========================== */
export default function Dashboard({ baseUrl = "http://localhost:5000" }) {
  const [range, setRange] = React.useState(30);
  const [filterType, setFilterType] = React.useState(""); 
  const [showRangeMenu, setShowRangeMenu] = React.useState(false);
  const ranges = [7, 14, 30, 60, 90];

  // Filters - You can fetch these dynamically if preferred
  const attackTypes = ["Phishing", "Malware", "DDoS", "Ransomware", "Social Engineering", "Data Leak"];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans selection:bg-cyan-500/30">
      <div className="max-w-[1800px] mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-950/30 border border-cyan-900/50 rounded-xl">
              <Shield className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Security Operations</h1>
              <p className="text-slate-400 text-sm">Real-time incident analytics & KPI monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
             {/* Filter Dropdown */}
             <div className="relative group">
               <button className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-all">
                 <Filter className="w-4 h-4 text-slate-400" />
                 <span>{filterType || "All Attacks"}</span>
                 <ChevronDown className="w-4 h-4 text-slate-500" />
               </button>
               <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden hidden group-hover:block">
                 <button onClick={() => setFilterType("")} className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-800 ${filterType === "" ? "text-cyan-400 font-bold" : "text-slate-300"}`}>All Attacks</button>
                 {attackTypes.map(type => (
                   <button key={type} onClick={() => setFilterType(type)} className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-800 ${filterType === type ? "text-cyan-400 font-bold" : "text-slate-300"}`}>{type}</button>
                 ))}
               </div>
             </div>

             {/* Time Range Selector */}
             <div className="relative">
              <button
                onClick={() => setShowRangeMenu(v => !v)}
                className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              >
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Last {range} Days</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${showRangeMenu ? 'rotate-180' : ''}`} />
              </button>

              {showRangeMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden">
                  {ranges.map(r => (
                    <button
                      key={r}
                      onClick={() => { setRange(r); setShowRangeMenu(false); }}
                      className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-800 transition-colors ${r === range ? "text-cyan-400 bg-slate-800/50" : "text-slate-300"}`}
                    >
                      {r} Days
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-emerald-400">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              LIVE
            </div>
          </div>
        </header>

        {/* --- ROW 1: Type Trends (Full Width) --- */}
        <div className="w-full min-h-[400px]">
          <TypeTrends 
            baseUrl={baseUrl} 
            range={Math.max(range, 30)} 
            topN={4}
            highlight 
            filterType={filterType}
            description="Overview: This section highlights the top most frequent types of security incidents detected. It automatically ranks them so you can see which threats are most active. 

Individual Graphs: Each box represents one specific type of incident. The trend line shows the volume of that attack week-by-week, helping you spot if a threat is spiking suddenly or has been a consistent problem."
          />
        </div>

        {/* --- ROW 2: Velocity + Real World Map (Side by Side) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[350px]">
          <div className="h-full">
            <VelocityMetrics 
              baseUrl={baseUrl} 
              range={range} 
              highlight 
              filterType={filterType}
              description="Shows how many new incidents occur each day. The bars represent daily activity, helping you spot sudden spikes or unusually busy days compared to the average."
            />
          </div>
          <div className="h-full">
            <RealWorldMap 
               baseUrl={baseUrl} 
               range={range} 
               filterType={filterType}
               description="A map showing where security incidents are coming from around the world. Larger circles mean more attacks are originating from that specific location."
             />
          </div>
        </div>

        {/* --- ROW 3: Status & Resolution (Side by Side) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[400px]">
          <div className="h-full">
            <StatusPieChart 
              baseUrl={baseUrl} 
              filterType={filterType}
              description="Shows the current status of all incidents. You can see how many are 'Open' (waiting), 'Investigating' (being worked on), or 'Resolved' (fixed), which helps track the team's workload."
            />
          </div>
          <div className="h-full">
            <ResolutionMetrics 
              baseUrl={baseUrl} 
              range={range} 
              filterType={filterType}
              description="Measures how fast the team is fixing security issues. It tracks the percentage of solved cases and the average number of days it takes to close an incident."
            />
          </div>
        </div>

        {/* --- ROW 4: Monthly Trends & Geographic List (Side by Side) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[450px]">
          <div className="h-full">
             <MoMGrowth 
               baseUrl={baseUrl} 
               months={6} 
               filterType={filterType}
               description="Shows the total number of incidents month by month. Green arrows mean the number of attacks is going down (good), while red arrows mean attacks are increasing compared to the previous month."
             />
          </div>
          <div className="h-full">
             <GeographicList 
               baseUrl={baseUrl} 
               range={range} 
               limit={8} 
               filterType={filterType}
               description="A ranked list of the top countries and cities causing security alerts. This gives specific details on exactly which locations are generating the most noise."
             />
          </div>
        </div>

        {/* --- ROW 5: Top Categories & Sector Analysis (Side by Side) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[350px]">
           <div className="h-full">
             <CategoryDistribution 
               baseUrl={baseUrl} 
               limit={12} 
               filterType={filterType}
               description="Lists the most common categories of security issues (like 'Login Failure' or 'Virus'). This helps the team understand what problems happen most often so they can prioritize fixing them."
             />
           </div>
           <div className="h-full">
             <SectorAnalysis 
               baseUrl={baseUrl} 
               range={range} 
               filterType={filterType}
               description="Breaks down attacks by industry sector (e.g., Finance, Healthcare). This helps identify which parts of the organization are being targeted the most."
             />
           </div>
        </div>

        <footer className="pt-8 border-t border-slate-900 text-center text-xs text-slate-600">
          SOC Dashboard v2.0 • Data refreshes automatically • {new Date().toLocaleDateString()}
        </footer>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(71, 85, 105, 0.5); border-radius: 2px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.5); }
      `}</style>
    </div>
  );
}