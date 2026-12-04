import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Wrench,
  CheckCircle2,
  User,
  AlertTriangle,
  Archive,
  Store,
  MapPin,
  Calendar,
  Phone,
  Clock,
  History,
  ArrowRight,
  Loader2,
  AlertCircle,
  Trash2
} from 'lucide-react';
import {
  TOOL_STATUS_MAP,
  TOOL_STATUS_ORDER,
  formatThaiDate,
  formatThaiDateTime,
  getDaysSince
} from '../utils/format';
import ImageGallery from './ImageGallery';

export default function ToolStatusModal({
  isOpen,
  onClose,
  tool,
  initialTab = 'status', // 'status' | 'history'
  readOnly = false,
  allTools = [],
  locations = [],
  teamMembers = [],
  currentUser,
  onUpdateStatus,
  onDeleteHistoryEntry
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const canDeleteHistory = !readOnly && (currentUser || '').replace(/\s+/g, ' ').trim() === 'ยุทธการ คำกลอน';

  const [activeTab, setActiveTab] = useState(readOnly ? 'history' : initialTab);
  const [deletingHistoryId, setDeletingHistoryId] = useState(null);
  const [targetStatus, setTargetStatus] = useState('usable');
  const [location, setLocation] = useState('');
  const [holder, setHolder] = useState('');
  const [repairShop, setRepairShop] = useState('');
  const [repairShopPhone, setRepairShopPhone] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [repairSentDate, setRepairSentDate] = useState(todayStr);
  const [repairExpectedDate, setRepairExpectedDate] = useState('');
  const [repairSentBy, setRepairSentBy] = useState('');
  const [repairEstimatedCost, setRepairEstimatedCost] = useState('');
  const [actualRepairCost, setActualRepairCost] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const knownRepairShops = useMemo(() => {
    const shops = new Set();
    for (const t of allTools) {
      if (t.repairShop) shops.add(t.repairShop);
      if (Array.isArray(t.history)) {
        for (const h of t.history) {
          if (h.repairShop) shops.add(h.repairShop);
        }
      }
    }
    return Array.from(shops);
  }, [allTools]);

  useEffect(() => {
    if (!isOpen || !tool) return;
    setActiveTab(readOnly ? 'history' : (initialTab || 'status'));

    // Suggest logical next status by default
    let suggested = tool.status || 'usable';
    if (tool.status === 'in_repair') suggested = 'usable';
    else if (tool.status === 'broken') suggested = 'in_repair';
    else if (tool.status === 'in_use') suggested = 'usable';

    setTargetStatus(suggested);
    setLocation(tool.location || locations[0] || 'โกดังใหญ่ ( ออฟฟิศ )');
    setHolder(tool.holder || '');
    setRepairShop(tool.repairShop || '');
    setRepairShopPhone(tool.repairShopPhone || '');
    setIssueDescription(tool.issueDescription || '');
    setRepairSentDate(tool.repairSentDate || todayStr);
    setRepairExpectedDate(tool.repairExpectedDate || '');
    setRepairSentBy(tool.repairSentBy || currentUser || '');
    setRepairEstimatedCost(tool.repairEstimatedCost || '');
    setActualRepairCost(tool.repairEstimatedCost || '');
    setNote('');
    setError('');
  }, [isOpen, tool?.id, initialTab, readOnly]);

  if (!isOpen || !tool) return null;

  const currentInfo = TOOL_STATUS_MAP[tool.status] || TOOL_STATUS_MAP.usable;
  const repairDays = tool.status === 'in_repair' ? getDaysSince(tool.repairSentDate) : null;
  const historyList = Array.isArray(tool.history) ? tool.history : [];

  const getStatusIcon = (st) => {
    if (st === 'usable') return <CheckCircle2 className="w-4 h-4" />;
    if (st === 'in_use') return <User className="w-4 h-4" />;
    if (st === 'in_repair') return <Wrench className="w-4 h-4" />;
    if (st === 'broken') return <AlertTriangle className="w-4 h-4" />;
    return <Archive className="w-4 h-4" />;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');

    if (targetStatus === 'in_repair' && !repairShop.trim()) {
      setError('กรุณาระบุว่า "ส่งซ่อมที่ไหน" (ชื่อร้านซ่อม / ศูนย์บริการ)');
      return;
    }
    if (targetStatus === 'in_use' && !holder.trim()) {
      setError('กรุณาระบุชื่อช่าง / ผู้เบิกเครื่องไปใช้งาน');
      return;
    }

    setIsSubmitting(true);
    try {
      await onUpdateStatus(tool.id, {
        status: targetStatus,
        location: location.trim() || tool.location,
        holder: targetStatus === 'in_use' ? holder.trim() : '',
        repairShop: targetStatus === 'in_repair' ? repairShop.trim() : '',
        repairShopPhone: targetStatus === 'in_repair' ? repairShopPhone.trim() : '',
        issueDescription: (targetStatus === 'in_repair' || targetStatus === 'broken' || targetStatus === 'retired')
          ? issueDescription.trim()
          : '',
        repairSentDate: targetStatus === 'in_repair' ? (repairSentDate || todayStr) : '',
        repairExpectedDate: targetStatus === 'in_repair' ? repairExpectedDate : '',
        repairSentBy: targetStatus === 'in_repair' ? (repairSentBy.trim() || currentUser) : '',
        repairEstimatedCost: targetStatus === 'in_repair' ? repairEstimatedCost.trim() : '',
        actualRepairCost: (tool.status === 'in_repair' && targetStatus === 'usable') ? actualRepairCost.trim() : '',
        note: note.trim(),
        user: currentUser
      });
      onClose();
    } catch (err) {
      setError(err.message || 'อัปเดตสถานะไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full my-6 border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Wrench className="w-5 h-5 text-orange-400" />
              <span>{readOnly ? 'ประวัติการซ่อม & สถานะเครื่องมือ' : 'จัดการสถานะ & ประวัติซ่อมเครื่องมือ'}</span>
            </h2>
            <p className="text-xs text-slate-400">
              [{tool.id}] {tool.toolType} • {tool.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tool Summary Strip */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
          <ImageGallery
            images={tool.images || tool.image}
            name={tool.name}
            className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 shrink-0"
            compact={true}
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                {tool.id}
              </span>
              <span className="text-[11px] font-semibold bg-orange-100 text-orange-800 px-2 py-0.5 rounded">
                {tool.toolType}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${currentInfo.badge}`}>
                สถานะเดิม: {currentInfo.label}
              </span>
            </div>
            <div className="font-bold text-slate-900 text-sm truncate mt-0.5">{tool.name}</div>
            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>📍 {tool.location}</span>
              {tool.status === 'in_repair' && tool.repairShop && (
                <span className="text-amber-700 font-semibold">
                  🏪 ร้านซ่อม: {tool.repairShop} {repairDays !== null ? `(ส่งมาแล้ว ${repairDays} วัน)` : ''}
                </span>
              )}
              {tool.status === 'in_use' && tool.holder && (
                <span className="text-blue-700 font-semibold">👷 ผู้เบิก: {tool.holder}</span>
              )}
            </div>
          </div>
        </div>

        {/* Inner Tabs */}
        <div className="px-5 pt-3 bg-white border-b border-slate-200 flex gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={() => setActiveTab('status')}
              className={`px-3.5 py-2 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
                activeTab === 'status'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>เปลี่ยนสถานะเครื่องมือ</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              (readOnly || activeTab === 'history')
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>ประวัติการซ่อม/สถานะ ({historyList.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {!readOnly && activeTab === 'status' ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Choose Target Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  เลือกสถานะใหม่ที่ต้องการเปลี่ยน:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {TOOL_STATUS_ORDER.map(st => {
                    const info = TOOL_STATUS_MAP[st];
                    const active = targetStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTargetStatus(st)}
                        className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition active:scale-95 ${
                          active
                            ? `${info.solid} border-transparent shadow-md`
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {getStatusIcon(st)}
                        <span className="text-[11px] leading-tight text-center">{info.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Context Banner when returning from repair */}
              {tool.status === 'in_repair' && targetStatus === 'usable' && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2.5">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>รับเครื่องซ่อมเสร็จแล้ว — เปลี่ยนกลับเป็น "ใช้งานได้"</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-900 mb-1">
                      ค่าซ่อมจริง (บาท - ถ้ามี)
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น 850 (เว้นว่างได้)"
                      value={actualRepairCost}
                      onChange={(e) => setActualRepairCost(e.target.value)}
                      className="w-full text-sm bg-white border border-emerald-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* IN_USE fields */}
              {targetStatus === 'in_use' && (
                <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-2.5">
                  <label className="block text-xs font-bold text-blue-900">
                    ชื่อช่าง / ผู้เบิกเครื่องไปใช้งาน <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    list="quick-holder-list"
                    placeholder="ระบุชื่อช่าง..."
                    value={holder}
                    onChange={(e) => setHolder(e.target.value)}
                    className="w-full text-sm bg-white border border-blue-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <datalist id="quick-holder-list">
                    {teamMembers.map((m, i) => <option key={i} value={m.name} />)}
                  </datalist>
                  {teamMembers.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {teamMembers.map((m, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setHolder(m.name)}
                          className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                            holder === m.name
                              ? 'bg-blue-600 text-white border-blue-600 font-bold'
                              : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-100'
                          }`}
                        >
                          {m.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* IN_REPAIR fields */}
              {targetStatus === 'in_repair' && (
                <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl space-y-3">
                  <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-amber-600" />
                    <span>ระบุรายละเอียดการส่งซ่อม</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      ส่งซ่อมที่ไหน (ชื่อร้านซ่อม / ศูนย์บริการ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      list="quick-repair-shops"
                      placeholder="เช่น ร้านช่างสมชาย บางบัวทอง, ศูนย์ซ่อม Bosch"
                      value={repairShop}
                      onChange={(e) => setRepairShop(e.target.value)}
                      className="w-full text-sm bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                    <datalist id="quick-repair-shops">
                      {knownRepairShops.map((shop, i) => <option key={i} value={shop} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      อาการเสีย / สิ่งที่ให้ซ่อม
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น สวิตช์ค้าง, หัวจับดอกหลวม, ไฟไม่เข้า"
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      className="w-full text-sm bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-amber-950 mb-1">วันที่ส่งซ่อม</label>
                      <input
                        type="date"
                        value={repairSentDate}
                        onChange={(e) => setRepairSentDate(e.target.value)}
                        className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-950 mb-1">เบอร์โทรร้าน (ถ้ามี)</label>
                      <input
                        type="tel"
                        placeholder="08x-xxx-xxxx"
                        value={repairShopPhone}
                        onChange={(e) => setRepairShopPhone(e.target.value)}
                        className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-amber-950 mb-1">ประเมินค่าซ่อม (บาท - ถ้ามี)</label>
                      <input
                        type="text"
                        placeholder="เช่น 850"
                        value={repairEstimatedCost}
                        onChange={(e) => setRepairEstimatedCost(e.target.value)}
                        className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-950 mb-1">กำหนดนัดรับ (ถ้ามี)</label>
                      <input
                        type="date"
                        value={repairExpectedDate}
                        onChange={(e) => setRepairExpectedDate(e.target.value)}
                        className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* BROKEN fields */}
              {targetStatus === 'broken' && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-2">
                  <label className="block text-xs font-bold text-red-900">
                    อาการเสีย (รอส่งซ่อม)
                  </label>
                  <input
                    type="text"
                    placeholder="ระบุอาการเสีย เช่น เปิดไม่ติด, มอเตอร์ไหม้, สายไฟขาด..."
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    className="w-full text-sm bg-white border border-red-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                  />
                </div>
              )}

              {/* RETIRED fields */}
              {targetStatus === 'retired' && (
                <div className="p-3.5 bg-slate-100 border border-slate-300 rounded-xl space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    สาเหตุที่ปลดระวาง / ซ่อมไม่ได้
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น ซ่อมไม่คุ้ม, พังถาวร, สูญหาย..."
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    className="w-full text-sm bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              )}

              {/* Location Field */}
              {targetStatus !== 'in_repair' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    <span>
                      {targetStatus === 'in_use'
                        ? 'นำไปใช้งานที่ไซต์ไหน / สถานที่ใด'
                        : 'สถานที่จัดเก็บเครื่องมือ'}
                    </span>
                  </label>
                  <input
                    type="text"
                    list="quick-tool-locations"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                  />
                  <datalist id="quick-tool-locations">
                    {locations.map((loc, i) => <option key={i} value={loc} />)}
                  </datalist>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {locations.map((loc, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLocation(loc)}
                        className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                          location === loc
                            ? 'bg-orange-600 text-white border-orange-600 font-bold'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  หมายเหตุเพิ่มเติม (ถ้ามี)
                </label>
                <input
                  type="text"
                  placeholder="ระบุบันทึกเพิ่มเติม..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Submit */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-semibold bg-orange-600 hover:bg-orange-500 disabled:bg-orange-400 text-white rounded-lg shadow-md flex items-center gap-1.5 transition active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>บันทึกเปลี่ยนสถานะ</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* HISTORY TIMELINE TAB */
            <div className="space-y-3">
              {canDeleteHistory && historyList.length > 0 && (
                <div className="text-[11px] flex items-center gap-1.5 text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>สิทธิ์ผู้ควบคุมระบบ (ยุทธการ คำกลอน): สามารถกดลบรายการประวัติได้</span>
                </div>
              )}

              {historyList.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  ยังไม่มีประวัติการเปลี่ยนแปลงสถานะสำหรับเครื่องนี้
                </div>
              ) : (
                historyList.map((entry, idx) => {
                  const toInfo = TOOL_STATUS_MAP[entry.toStatus] || TOOL_STATUS_MAP.usable;
                  const fromInfo = entry.fromStatus ? TOOL_STATUS_MAP[entry.fromStatus] : null;
                  const isDeletingThis = deletingHistoryId === entry.id;
                  return (
                    <div key={entry.id || idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          {fromInfo && (
                            <>
                              <span className={`px-2 py-0.5 rounded border text-[10px] ${fromInfo.badge}`}>
                                {fromInfo.shortLabel}
                              </span>
                              <ArrowRight className="w-3 h-3 text-slate-400" />
                            </>
                          )}
                          <span className={`px-2 py-0.5 rounded border text-[10px] ${toInfo.badge}`}>
                            {toInfo.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-400">
                            {formatThaiDateTime(entry.timestamp)}
                          </span>
                          {canDeleteHistory && onDeleteHistoryEntry && entry.id && (
                            <button
                              type="button"
                              disabled={isDeletingThis}
                              onClick={async () => {
                                if (!window.confirm('ต้องการลบรายการประวัติการซ่อม/สถานะนี้ใช่หรือไม่?')) return;
                                setDeletingHistoryId(entry.id);
                                try {
                                  await onDeleteHistoryEntry(tool.id, entry.id);
                                } finally {
                                  setDeletingHistoryId(null);
                                }
                              }}
                              className="p-1 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition disabled:opacity-40"
                              title="ลบรายการประวัตินี้ (เฉพาะ ยุทธการ คำกลอน)"
                            >
                              {isDeletingThis ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {entry.repairShop && (
                        <div className="text-xs text-amber-800 font-semibold">
                          🏪 ร้านซ่อม: {entry.repairShop}
                        </div>
                      )}
                      {entry.holder && (
                        <div className="text-xs text-blue-800 font-semibold">
                          👷 ผู้เบิกใช้งาน: {entry.holder}
                        </div>
                      )}
                      {entry.issueDescription && (
                        <div className="text-xs text-red-700">
                          🔧 อาการ/รายละเอียด: {entry.issueDescription}
                        </div>
                      )}
                      {entry.cost && (
                        <div className="text-xs text-emerald-700 font-semibold">
                          💰 ค่าซ่อม: {entry.cost} บาท
                        </div>
                      )}
                      {entry.note && (
                        <div className="text-xs text-slate-600">{entry.note}</div>
                      )}
                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                        <span>📍 {entry.location || '-'}</span>
                        <span>โดย: {entry.user || '-'}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
