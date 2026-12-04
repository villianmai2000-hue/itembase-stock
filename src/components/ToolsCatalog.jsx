import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Search,
  Plus,
  Printer,
  Edit,
  Trash2,
  MapPin,
  CheckCircle2,
  User,
  AlertTriangle,
  Archive,
  Store,
  Phone,
  Calendar,
  Clock,
  Copy,
  History,
  LayoutGrid,
  List,
  Navigation,
  ExternalLink,
  Layers,
  X,
  RefreshCw
} from 'lucide-react';
import {
  TOOL_STATUS_MAP,
  TOOL_STATUS_ORDER,
  formatThaiDate,
  formatThaiDateTime,
  getDaysSince
} from '../utils/format';
import ImageGallery from './ImageGallery';

export default function ToolsCatalog({
  tools = [],
  locations = [],
  readOnly = false,
  onOpenAddTool,
  onOpenEditTool,
  onDuplicateTool,
  onOpenStatusModal,
  onDeleteTool,
  onOpenPrintModal
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedToolType, setSelectedToolType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // '' = all, or 'usable'|'in_use'|'in_repair'|'broken'|'retired'
  const [selectedLocation, setSelectedLocation] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Build grouped summary by toolType (e.g., "สว่าน" -> { total: 3, usable: 1, in_repair: 1, broken: 1, ... })
  const toolGroups = useMemo(() => {
    const map = new Map();
    for (const t of tools) {
      const type = t.toolType || 'เครื่องมือช่างอื่นๆ';
      if (!map.has(type)) {
        map.set(type, {
          type,
          total: 0,
          usable: 0,
          in_use: 0,
          in_repair: 0,
          broken: 0,
          retired: 0
        });
      }
      const g = map.get(type);
      g.total += 1;
      const st = TOOL_STATUS_MAP[t.status] ? t.status : 'usable';
      g[st] += 1;
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [tools]);

  // Tools scoped to selected toolType (for accurate status counts per selected tool group)
  const scopedTools = useMemo(() => {
    if (!selectedToolType) return tools;
    return tools.filter(t => (t.toolType || 'เครื่องมือช่างอื่นๆ') === selectedToolType);
  }, [tools, selectedToolType]);

  // Status counts for KPI cards (dynamically reflects selectedToolType!)
  const statusCounts = useMemo(() => {
    const counts = { all: scopedTools.length, usable: 0, in_use: 0, in_repair: 0, broken: 0, retired: 0 };
    for (const t of scopedTools) {
      const st = TOOL_STATUS_MAP[t.status] ? t.status : 'usable';
      counts[st] += 1;
    }
    return counts;
  }, [scopedTools]);

  // All locations available in tools + settings
  const allLocations = useMemo(() => {
    return Array.from(new Set(['โกดังใหญ่ ( ออฟฟิศ )', ...locations, ...tools.map(t => t.location).filter(Boolean)]));
  }, [locations, tools]);

  // Final filtered list
  const filteredTools = useMemo(() => {
    return scopedTools.filter(tool => {
      if (selectedStatus && tool.status !== selectedStatus) return false;
      if (selectedLocation && tool.location !== selectedLocation) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = [
          tool.id,
          tool.name,
          tool.toolType,
          tool.brandModel,
          tool.serialNumber,
          tool.location,
          tool.holder,
          tool.repairShop,
          tool.issueDescription,
          tool.note
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedTools, selectedStatus, selectedLocation, searchQuery]);

  const hasActiveFilters = Boolean(selectedToolType || selectedStatus || selectedLocation || searchQuery.trim());

  const clearAllFilters = () => {
    setSelectedToolType('');
    setSelectedStatus('');
    setSelectedLocation('');
    setSearchQuery('');
  };

  const kpiCards = [
    {
      key: '',
      label: selectedToolType ? `${selectedToolType} ทั้งหมด` : 'เครื่องมือทั้งหมด',
      count: statusCounts.all,
      icon: Layers,
      iconBg: 'bg-slate-100 text-slate-700',
      textCol: 'text-slate-900',
      activeRing: 'ring-2 ring-slate-700 border-slate-400 bg-slate-50'
    },
    {
      key: 'usable',
      label: 'ใช้งานได้',
      count: statusCounts.usable,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      textCol: 'text-emerald-700',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-400 bg-emerald-50'
    },
    {
      key: 'in_use',
      label: 'กำลังใช้งาน',
      count: statusCounts.in_use,
      icon: User,
      iconBg: 'bg-blue-50 text-blue-600',
      textCol: 'text-blue-700',
      activeRing: 'ring-2 ring-blue-500 border-blue-400 bg-blue-50'
    },
    {
      key: 'in_repair',
      label: 'ส่งซ่อม',
      count: statusCounts.in_repair,
      icon: Wrench,
      iconBg: 'bg-amber-50 text-amber-600',
      textCol: 'text-amber-700',
      activeRing: 'ring-2 ring-amber-500 border-amber-400 bg-amber-50'
    },
    {
      key: 'broken',
      label: 'เสียยังไม่ซ่อม',
      count: statusCounts.broken,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600',
      textCol: 'text-red-700',
      activeRing: 'ring-2 ring-red-500 border-red-400 bg-red-50'
    },
    {
      key: 'retired',
      label: 'ปลดระวาง',
      count: statusCounts.retired,
      icon: Archive,
      iconBg: 'bg-slate-100 text-slate-500',
      textCol: 'text-slate-600',
      activeRing: 'ring-2 ring-slate-500 border-slate-400 bg-slate-100'
    }
  ];

  return (
    <div className="space-y-5">

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex flex-wrap items-center gap-2">
            <Wrench className="w-6 h-6 text-orange-500 shrink-0" />
            <span>ทะเบียนเครื่องมือช่าง & ซ่อมบำรุง</span>
            <span className="text-xs bg-orange-100 text-orange-800 px-2.5 py-1 rounded-full font-semibold">
              {tools.length} ตัว
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            แยกติดตามเครื่องมือช่างรายตัว (สว่าน, หินเจียร ฯลฯ) — กดดูเฉพาะเครื่องใช้งานได้, กำลังใช้งาน, ส่งซ่อมที่ไหน หรือเสียรอซ่อม
          </p>
        </div>

        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            {tools.length > 0 && (
              <button
                onClick={() => onOpenPrintModal(null)}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition border border-slate-300"
                title="พิมพ์สติ๊กเกอร์ QR เครื่องมือทั้งหมด"
              >
                <Printer className="w-4 h-4" />
                <span>พิมพ์ QR เครื่องมือ</span>
              </button>
            )}
            <button
              onClick={onOpenAddTool}
              className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-orange-600/20 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>ลงทะเบียนเครื่องมือใหม่</span>
            </button>
          </div>
        )}
      </div>

      {/* TOOL GROUP SELECTOR (แสดงหมวดประเภทเครื่องมือ เช่น สว่านทั้งหมด 3 ตัว: ใช้ได้ 1 | ส่งซ่อม 1 | เสีย 1) */}
      {toolGroups.length > 0 && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-orange-500" />
              <span>เลือกดูตามกลุ่มเครื่องมือ (คลิกเพื่อดูเครื่องมือชนิดนี้ทั้งหมดในระบบ):</span>
            </div>
            {selectedToolType && (
              <button
                onClick={() => setSelectedToolType('')}
                className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>ดูทุกประเภท</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {/* All Tool Types Pill */}
            <button
              onClick={() => setSelectedToolType('')}
              className={`px-3.5 py-2 rounded-xl border text-left transition flex items-center gap-2 ${
                selectedToolType === ''
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <span className="text-xs font-bold">ทุกประเภท</span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                selectedToolType === '' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {tools.length} ตัว
              </span>
            </button>

            {/* Each Tool Group Card-Pill with live mini status breakdown */}
            {toolGroups.map(group => {
              const isSelected = selectedToolType === group.type;
              return (
                <button
                  key={group.type}
                  onClick={() => setSelectedToolType(isSelected ? '' : group.type)}
                  className={`px-3.5 py-2 rounded-xl border text-left transition flex flex-wrap items-center gap-2 ${
                    isSelected
                      ? 'bg-orange-600 text-white border-orange-600 shadow-md ring-2 ring-orange-300'
                      : 'bg-white hover:bg-orange-50/60 text-slate-800 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  <span className="text-xs font-bold">{group.type}</span>
                  <span className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-md ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {group.total} ตัว
                  </span>
                  {/* Mini breakdown dots */}
                  <div className="flex items-center gap-1 text-[10px] font-bold">
                    {group.usable > 0 && (
                      <span
                        title="ใช้งานได้"
                        className={`px-1.5 py-0.5 rounded ${isSelected ? 'bg-emerald-400/30 text-white' : 'bg-emerald-100 text-emerald-800'}`}
                      >
                        ใช้ได้ {group.usable}
                      </span>
                    )}
                    {group.in_use > 0 && (
                      <span
                        title="กำลังใช้งาน"
                        className={`px-1.5 py-0.5 rounded ${isSelected ? 'bg-blue-400/30 text-white' : 'bg-blue-100 text-blue-800'}`}
                      >
                        ใช้อยู่ {group.in_use}
                      </span>
                    )}
                    {group.in_repair > 0 && (
                      <span
                        title="ส่งซ่อม"
                        className={`px-1.5 py-0.5 rounded ${isSelected ? 'bg-amber-300/30 text-white' : 'bg-amber-100 text-amber-900'}`}
                      >
                        ซ่อม {group.in_repair}
                      </span>
                    )}
                    {group.broken > 0 && (
                      <span
                        title="เสียยังไม่ซ่อม"
                        className={`px-1.5 py-0.5 rounded ${isSelected ? 'bg-red-400/40 text-white' : 'bg-red-100 text-red-800'}`}
                      >
                        เสีย {group.broken}
                      </span>
                    )}
                    {group.retired > 0 && (
                      <span
                        title="ปลดระวาง"
                        className={`px-1.5 py-0.5 rounded ${isSelected ? 'bg-slate-200/30 text-white' : 'bg-slate-200 text-slate-600'}`}
                      >
                        ปลด {group.retired}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* CLICKABLE STATUS FILTER KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {kpiCards.map(card => {
          const Icon = card.icon;
          const isActive = selectedStatus === card.key;
          return (
            <button
              key={card.key || 'all'}
              type="button"
              onClick={() => setSelectedStatus(isActive && card.key !== '' ? '' : card.key)}
              className={`p-3.5 rounded-xl border shadow-sm flex items-center gap-3 text-left transition cursor-pointer active:scale-95 ${
                isActive ? card.activeRing : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 font-semibold truncate">{card.label}</div>
                <div className={`text-xl font-extrabold leading-tight ${card.textCol}`}>
                  {card.count} <span className="text-[11px] font-normal text-slate-400">ตัว</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Filter Status Indicator */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-orange-50 border border-orange-200 px-4 py-2.5 rounded-xl text-xs text-orange-900">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">กำลังกรองดู:</span>
            {selectedToolType && (
              <span className="bg-orange-600 text-white font-bold px-2.5 py-0.5 rounded-full">
                กลุ่ม: {selectedToolType}
              </span>
            )}
            {selectedStatus && (
              <span className={`font-bold px-2.5 py-0.5 rounded-full border ${TOOL_STATUS_MAP[selectedStatus]?.badge}`}>
                สถานะ: {TOOL_STATUS_MAP[selectedStatus]?.label}
              </span>
            )}
            {selectedLocation && (
              <span className="bg-white border border-orange-300 text-orange-900 font-semibold px-2.5 py-0.5 rounded-full">
                สถานที่: {selectedLocation}
              </span>
            )}
            {searchQuery.trim() && (
              <span className="bg-white border border-orange-300 text-orange-900 font-semibold px-2.5 py-0.5 rounded-full">
                คำค้น: "{searchQuery.trim()}"
              </span>
            )}
            <span className="text-orange-700 font-semibold">→ พบ {filteredTools.length} ตัว</span>
          </div>
          <button
            onClick={clearAllFilters}
            className="text-xs font-bold text-orange-700 hover:text-orange-900 underline"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      )}

      {/* Search, Location & View Mode Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="ค้นหาชื่อเครื่องมือ, รหัส TL, ร้านซ่อม, ชื่อช่าง หรืออาการเสีย..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3.5 py-2 focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
          >
            <option value="">ทุกสถานที่จัดเก็บ ({allLocations.length})</option>
            {allLocations.map((l, i) => (
              <option key={i} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white shadow text-orange-600' : 'text-slate-500 hover:text-slate-800'}`}
            title="มุมมองการ์ด"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-white shadow text-orange-600' : 'text-slate-500 hover:text-slate-800'}`}
            title="มุมมองตาราง"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredTools.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 sm:p-12 text-center border border-slate-200 shadow-sm">
          <Wrench className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 mb-1">
            {tools.length === 0
              ? 'ยังไม่มีเครื่องมือช่างในทะเบียน'
              : 'ไม่พบเครื่องมือช่างตามเงื่อนไขที่กรอง'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
            {tools.length === 0
              ? (readOnly ? 'ยังไม่มีรายการเครื่องมือช่างในระบบ' : 'เริ่มลงทะเบียนเครื่องมือช่างรายตัว เช่น สว่าน #1 (ใช้งานได้), สว่าน #2 (ส่งซ่อม), สว่าน #3 (เสียยังไม่ซ่อม) เพื่อแยกสถานะและติดตามได้ชัดเจน')
              : 'ลองกด "ล้างตัวกรองทั้งหมด" เพื่อดูรายการเครื่องมือทั้งหมด'}
          </p>
          <div className="flex items-center justify-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                <span>ล้างตัวกรอง</span>
              </button>
            )}
            {!readOnly && (
              <button
                onClick={onOpenAddTool}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow"
              >
                <Plus className="w-4 h-4" />
                <span>ลงทะเบียนเครื่องมือใหม่</span>
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTools.map(tool => {
            const stInfo = TOOL_STATUS_MAP[tool.status] || TOOL_STATUS_MAP.usable;
            const repairDays = tool.status === 'in_repair' ? getDaysSince(tool.repairSentDate) : null;
            const isRepairOverdue = repairDays !== null && repairDays >= 7;
            const historyCount = Array.isArray(tool.history) ? tool.history.length : 0;

            return (
              <div
                key={tool.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all border border-slate-200 overflow-hidden flex flex-col"
              >
                {/* Photo Header */}
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <ImageGallery
                    images={tool.images || tool.image}
                    name={tool.name}
                    className="absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent pointer-events-none"></div>

                  {/* Top-left: ID & Tool Group */}
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[65%]">
                    <span className="font-mono text-xs font-bold bg-slate-900/85 backdrop-blur-md text-white px-2.5 py-1 rounded-md border border-white/20 shadow">
                      {tool.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedToolType(tool.toolType)}
                      className="text-[11px] font-bold bg-orange-600/95 hover:bg-orange-500 text-white px-2 py-0.5 rounded-md shadow truncate max-w-[140px]"
                      title={`คลิกเพื่อดูกลุ่ม "${tool.toolType}" ทั้งหมด`}
                    >
                      {tool.toolType}
                    </button>
                  </div>

                  {/* Top-right: Status Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg shadow-md ${stInfo.solid}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                      <span>{stInfo.label}</span>
                    </span>
                  </div>

                  {/* Bottom-left: Brand / Serial */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-white text-[11px] font-medium drop-shadow">
                    <span className="truncate">
                      {tool.brandModel || tool.location}
                    </span>
                    {tool.serialNumber && (
                      <span className="font-mono text-[10px] bg-black/45 px-1.5 py-0.5 rounded shrink-0">
                        S/N: {tool.serialNumber}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2.5">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {tool.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span>{tool.location}</span>
                        </span>
                        {tool.gps && (
                          <a
                            href={`https://www.google.com/maps?q=${tool.gps.lat},${tool.gps.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded"
                          >
                            <Navigation className="w-2.5 h-2.5" />
                            <span>GPS</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* CONTEXT-SPECIFIC STATUS BOX */}
                    {tool.status === 'usable' && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="font-semibold">สภาพพร้อมใช้งาน</span>
                      </div>
                    )}

                    {tool.status === 'in_use' && (
                      <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-blue-900">
                          <User className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>ผู้เบิกใช้งาน: {tool.holder || 'ไม่ระบุ'}</span>
                        </div>
                        {tool.checkedOutAt && (
                          <div className="text-[11px] text-blue-700 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>เบิกเมื่อ: {formatThaiDate(tool.checkedOutAt)}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {tool.status === 'in_repair' && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-extrabold text-amber-950 flex items-center gap-1.5">
                            <Store className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>ส่งซ่อมที่: {tool.repairShop || 'ไม่ระบุร้าน'}</span>
                          </div>
                          {repairDays !== null && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              isRepairOverdue
                                ? 'bg-red-600 text-white'
                                : 'bg-amber-200 text-amber-900'
                            }`}>
                              {repairDays === 0 ? 'ส่งวันนี้' : `${repairDays} วันแล้ว`}
                            </span>
                          )}
                        </div>

                        {tool.issueDescription && (
                          <div className="text-[11px] text-amber-900">
                            <b>อาการ:</b> {tool.issueDescription}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-amber-800 pt-0.5">
                          {tool.repairSentDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>ส่ง: {formatThaiDate(tool.repairSentDate)}</span>
                            </span>
                          )}
                          {tool.repairSentBy && (
                            <span>โดย: {tool.repairSentBy}</span>
                          )}
                          {tool.repairEstimatedCost && (
                            <span className="font-semibold">ประเมิน: ฿{tool.repairEstimatedCost}</span>
                          )}
                        </div>

                        {tool.repairShopPhone && (
                          <a
                            href={`tel:${tool.repairShopPhone}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-white border border-amber-300 hover:bg-amber-100 px-2 py-0.5 rounded-lg mt-1 transition"
                          >
                            <Phone className="w-3 h-3 text-amber-600" />
                            <span>โทรร้าน: {tool.repairShopPhone}</span>
                          </a>
                        )}
                      </div>
                    )}

                    {tool.status === 'broken' && (
                      <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-950 space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-red-800">
                          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>เสีย / รอส่งซ่อม</span>
                        </div>
                        <div className="text-[11px] text-red-800">
                          <b>อาการ:</b> {tool.issueDescription || 'ยังไม่ได้ระบุอาการเสีย'}
                        </div>
                      </div>
                    )}

                    {tool.status === 'retired' && (
                      <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-300 text-xs text-slate-700 space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <Archive className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>ปลดระวาง / ซ่อมไม่ได้</span>
                        </div>
                        {tool.issueDescription && (
                          <div className="text-[11px] text-slate-600">สาเหตุ: {tool.issueDescription}</div>
                        )}
                      </div>
                    )}

                    {tool.note && (
                      <p className="text-xs text-slate-500 line-clamp-2">{tool.note}</p>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>อัปเดต: {formatThaiDateTime(tool.updatedAt)}</span>
                      <span>โดย: {tool.updatedBy}</span>
                    </div>

                    {/* Primary Buttons (Logged-in members only) */}
                    {!readOnly && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onOpenStatusModal(tool, 'status')}
                          className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 px-2.5 rounded-lg transition active:scale-95"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-orange-400" />
                          <span>เปลี่ยนสถานะ</span>
                        </button>

                        <button
                          onClick={() => onDuplicateTool(tool)}
                          className="flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold py-2 px-2.5 rounded-lg transition border border-orange-200 active:scale-95"
                          title="เพิ่มเครื่องรุ่นเดียวกันอีก 1 ตัว (คัดลอกชื่อ รูป ประเภท ให้อัตโนมัติ)"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>+ เพิ่มรุ่นเดียวกัน</span>
                        </button>
                      </div>
                    )}

                    {/* Secondary Actions */}
                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <button
                        onClick={() => onOpenStatusModal(tool, 'history')}
                        className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>ประวัติ ({historyCount})</span>
                      </button>

                      {!readOnly && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onOpenPrintModal(tool)}
                            className="text-slate-400 hover:text-slate-800 p-1"
                            title="พิมพ์สติ๊กเกอร์ QR เครื่องนี้"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onOpenEditTool(tool)}
                            className="text-slate-400 hover:text-orange-600 p-1"
                            title="แก้ไขข้อมูล"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTool(tool.id)}
                            className="text-slate-400 hover:text-red-600 p-1"
                            title="ลบเครื่องมือนี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-3 px-4">รูป</th>
                  <th className="py-3 px-4">รหัส / ชื่อเครื่องมือ</th>
                  <th className="py-3 px-4">กลุ่มเครื่องมือ</th>
                  <th className="py-3 px-4">สถานะ</th>
                  <th className="py-3 px-4">รายละเอียด (ร้านซ่อม / ผู้เบิก / อาการ)</th>
                  <th className="py-3 px-4">สถานที่</th>
                  <th className="py-3 px-4 text-right">{readOnly ? 'ประวัติ' : 'จัดการ'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredTools.map(tool => {
                  const stInfo = TOOL_STATUS_MAP[tool.status] || TOOL_STATUS_MAP.usable;
                  const repairDays = tool.status === 'in_repair' ? getDaysSince(tool.repairSentDate) : null;
                  return (
                    <tr key={tool.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-2.5 px-4 w-16">
                        <ImageGallery
                          images={tool.images || tool.image}
                          name={tool.name}
                          className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200"
                          compact={true}
                        />
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-mono text-[11px] font-bold text-slate-400">{tool.id}</div>
                        <div className="font-bold text-slate-900 text-sm">{tool.name}</div>
                        {tool.brandModel && <div className="text-[11px] text-slate-500">{tool.brandModel}</div>}
                      </td>
                      <td className="py-2.5 px-4">
                        <button
                          onClick={() => setSelectedToolType(tool.toolType)}
                          className="bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 px-2 py-0.5 rounded text-[11px] font-semibold"
                        >
                          {tool.toolType}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${stInfo.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${stInfo.dot}`}></span>
                          <span>{stInfo.label}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-4 max-w-xs">
                        {tool.status === 'in_repair' ? (
                          <div className="space-y-0.5">
                            <div className="font-bold text-amber-900">🏪 {tool.repairShop || 'ไม่ระบุร้าน'}</div>
                            {tool.issueDescription && <div className="text-slate-600">{tool.issueDescription}</div>}
                            {repairDays !== null && (
                              <div className={`text-[10px] font-bold ${repairDays >= 7 ? 'text-red-600' : 'text-amber-700'}`}>
                                ส่งซ่อมเมื่อ {formatThaiDate(tool.repairSentDate)} ({repairDays} วันแล้ว)
                              </div>
                            )}
                          </div>
                        ) : tool.status === 'in_use' ? (
                          <div className="text-blue-800 font-semibold">👷 ผู้เบิก: {tool.holder || '-'}</div>
                        ) : tool.status === 'broken' ? (
                          <div className="text-red-700">⚠️ {tool.issueDescription || 'เสีย (รอส่งซ่อม)'}</div>
                        ) : tool.status === 'retired' ? (
                          <div className="text-slate-500">{tool.issueDescription || 'ปลดระวาง'}</div>
                        ) : (
                          <span className="text-emerald-700 font-medium">พร้อมใช้งาน</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="truncate max-w-[160px]">{tool.location}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        {readOnly ? (
                          <button
                            onClick={() => onOpenStatusModal(tool, 'history')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>ดูประวัติ ({Array.isArray(tool.history) ? tool.history.length : 0})</span>
                          </button>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onOpenStatusModal(tool, 'status')}
                              className="px-2 py-1 bg-slate-900 hover:bg-slate-700 text-white rounded text-[11px] font-semibold"
                              title="เปลี่ยนสถานะ / แจ้งซ่อม"
                            >
                              เปลี่ยนสถานะ
                            </button>
                            <button
                              onClick={() => onDuplicateTool(tool)}
                              className="p-1.5 text-orange-600 hover:bg-orange-50 rounded"
                              title="+ เพิ่มอีกตัวรุ่นเดียวกัน"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onOpenPrintModal(tool)}
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                              title="พิมพ์ QR"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onOpenEditTool(tool)}
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                              title="แก้ไข"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteTool(tool.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                              title="ลบ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
