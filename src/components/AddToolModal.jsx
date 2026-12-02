import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Camera,
  Upload,
  Image as ImageIcon,
  MapPin,
  Wrench,
  AlertCircle,
  QrCode,
  Check,
  Navigation,
  ExternalLink,
  Loader2,
  Copy,
  User,
  Store,
  Calendar,
  Phone,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Archive
} from 'lucide-react';
import { DEFAULT_TOOL_TYPES, TOOL_STATUS_MAP, TOOL_STATUS_ORDER } from '../utils/format';

// Helper to compute next numbered name when duplicating a tool (e.g. "สว่าน Bosch #1" -> "สว่าน Bosch #2")
function getNextDuplicateName(sourceName, allTools) {
  const clean = (sourceName || '').trim();
  const baseName = clean.replace(/\s*(?:#|ตัวที่|เครื่องที่)\s*\d+$/i, '').trim() || clean;

  // Find max suffix across all existing tools sharing the same baseName
  let maxNum = 1;
  for (const t of allTools || []) {
    const tName = (t.name || '').trim();
    if (tName.toLowerCase() === baseName.toLowerCase()) {
      maxNum = Math.max(maxNum, 1);
    } else {
      const m = tName.match(/^(.*?)\s*(?:#|ตัวที่|เครื่องที่)\s*(\d+)$/i);
      if (m && m[1].trim().toLowerCase() === baseName.toLowerCase()) {
        maxNum = Math.max(maxNum, parseInt(m[2], 10));
      }
    }
  }
  return `${baseName} #${maxNum + 1}`;
}

export default function AddToolModal({
  isOpen,
  onClose,
  onSave,
  toolToEdit,
  duplicateSource,
  allTools = [],
  locations = [],
  teamMembers = [],
  currentUser,
  isSaving = false
}) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [toolType, setToolType] = useState('สว่าน');
  const [name, setName] = useState('');
  const [customId, setCustomId] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [status, setStatus] = useState('usable');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');

  // Status-specific fields
  const [holder, setHolder] = useState('');
  const [repairShop, setRepairShop] = useState('');
  const [repairShopPhone, setRepairShopPhone] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [repairSentDate, setRepairSentDate] = useState(todayStr);
  const [repairExpectedDate, setRepairExpectedDate] = useState('');
  const [repairSentBy, setRepairSentBy] = useState('');
  const [repairEstimatedCost, setRepairEstimatedCost] = useState('');

  // Multi-image handling
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [error, setError] = useState('');

  // GPS Coordinates
  const [gpsData, setGpsData] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Merge default tool types with any custom tool types already used in DB
  const toolTypeOptions = useMemo(() => {
    const existing = allTools.map(t => t.toolType).filter(Boolean);
    return Array.from(new Set([...existing, ...DEFAULT_TOOL_TYPES]));
  }, [allTools]);

  // Known repair shops from existing tools for fast autocomplete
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
    if (!isOpen) return;

    if (toolToEdit) {
      setToolType(toolToEdit.toolType || 'สว่าน');
      setName(toolToEdit.name || '');
      setCustomId(toolToEdit.id || '');
      setBrandModel(toolToEdit.brandModel || '');
      setSerialNumber(toolToEdit.serialNumber || '');
      setStatus(toolToEdit.status || 'usable');
      setLocation(toolToEdit.location || (locations[0] || 'โกดังใหญ่ ( ออฟฟิศ )'));
      setNote(toolToEdit.note || '');
      setHolder(toolToEdit.holder || '');
      setRepairShop(toolToEdit.repairShop || '');
      setRepairShopPhone(toolToEdit.repairShopPhone || '');
      setIssueDescription(toolToEdit.issueDescription || '');
      setRepairSentDate(toolToEdit.repairSentDate || todayStr);
      setRepairExpectedDate(toolToEdit.repairExpectedDate || '');
      setRepairSentBy(toolToEdit.repairSentBy || currentUser || '');
      setRepairEstimatedCost(toolToEdit.repairEstimatedCost || '');

      const existing = toolToEdit.images && toolToEdit.images.length > 0
        ? toolToEdit.images
        : toolToEdit.image ? [toolToEdit.image] : [];
      setImagePreviews(existing);
      setImageFiles([]);
      setGpsData(toolToEdit.gps || null);
    } else if (duplicateSource) {
      // Duplicate mode: copy type, brand, images, location & auto-increment name (#2, #3...)
      setToolType(duplicateSource.toolType || 'สว่าน');
      setName(getNextDuplicateName(duplicateSource.name, allTools));
      setCustomId('');
      setBrandModel(duplicateSource.brandModel || '');
      setSerialNumber('');
      setStatus('usable');
      setLocation(duplicateSource.location || (locations[0] || 'โกดังใหญ่ ( ออฟฟิศ )'));
      setNote(duplicateSource.note || '');
      setHolder('');
      setRepairShop('');
      setRepairShopPhone('');
      setIssueDescription('');
      setRepairSentDate(todayStr);
      setRepairExpectedDate('');
      setRepairSentBy(currentUser || '');
      setRepairEstimatedCost('');

      const existing = duplicateSource.images && duplicateSource.images.length > 0
        ? duplicateSource.images
        : duplicateSource.image ? [duplicateSource.image] : [];
      setImagePreviews(existing);
      setImageFiles([]);
      setGpsData(duplicateSource.gps || null);
    } else {
      setToolType('สว่าน');
      setName('');
      setCustomId('');
      setBrandModel('');
      setSerialNumber('');
      setStatus('usable');
      setLocation(locations[0] || 'โกดังใหญ่ ( ออฟฟิศ )');
      setNote('');
      setHolder('');
      setRepairShop('');
      setRepairShopPhone('');
      setIssueDescription('');
      setRepairSentDate(todayStr);
      setRepairExpectedDate('');
      setRepairSentBy(currentUser || '');
      setRepairEstimatedCost('');
      setImagePreviews([]);
      setImageFiles([]);
      setGpsData(null);
    }
    setGpsError('');
    setError('');
  }, [toolToEdit, duplicateSource, isOpen, locations, currentUser]);

  if (!isOpen) return null;

  const MAX_IMAGES = 8;

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      setGpsError('เบราว์เซอร์หรืออุปกรณ์นี้ไม่รองรับการดึงพิกัด GPS');
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const accuracy = Math.round(pos.coords.accuracy);
        setGpsData({ lat, lng, accuracy });
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) setGpsError('กรุณาอนุญาตการเข้าถึงพิกัด GPS บนเบราว์เซอร์');
        else if (err.code === 2) setGpsError('ไม่สามารถจับสัญญาณพิกัด GPS ได้');
        else setGpsError('หมดเวลาในการค้นหาพิกัด GPS กรุณาลองใหม่');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleImageFilesChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const remaining = MAX_IMAGES - imagePreviews.length;
    if (remaining <= 0) {
      setError(`อัพโหลดรูปได้สูงสุด ${MAX_IMAGES} รูปต่อเครื่อง`);
      e.target.value = '';
      return;
    }
    const toAdd = files.slice(0, remaining);
    setError('');
    toAdd.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
    setImageFiles(prev => [...prev, ...toAdd]);
    e.target.value = '';
  };

  const handleRemoveImage = (idx) => {
    const preview = imagePreviews[idx];
    if (preview.startsWith('data:')) {
      const fileIdx = imagePreviews.slice(0, idx).filter(p => p.startsWith('data:')).length;
      setImageFiles(prev => prev.filter((_, i) => i !== fileIdx));
    }
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!toolType.trim()) {
      setError('กรุณาระบุกลุ่ม / ประเภทเครื่องมือ (เช่น สว่าน, หินเจียร)');
      return;
    }
    if (!name.trim()) {
      setError('กรุณาระบุชื่อเครื่องมือช่าง (เช่น สว่านโรตารี่ Bosch #1)');
      return;
    }
    if (status === 'in_repair' && !repairShop.trim()) {
      setError('กรุณาระบุว่า "ส่งซ่อมที่ไหน" (ชื่อร้านซ่อม หรือ ศูนย์บริการ)');
      return;
    }
    if (status === 'in_use' && !holder.trim()) {
      setError('กรุณาระบุชื่อช่าง / ผู้ที่เบิกเครื่องไปใช้งาน');
      return;
    }

    const existingImageUrls = imagePreviews.filter(p => !p.startsWith('data:') && p.trim());

    const formData = {
      toolType: toolType.trim(),
      name: name.trim(),
      customId: customId.trim() || undefined,
      brandModel: brandModel.trim(),
      serialNumber: serialNumber.trim(),
      status,
      location: (location || '').trim() || 'โกดังใหญ่ ( ออฟฟิศ )',
      gps: gpsData || undefined,
      holder: status === 'in_use' ? holder.trim() : '',
      repairShop: status === 'in_repair' ? repairShop.trim() : '',
      repairShopPhone: status === 'in_repair' ? repairShopPhone.trim() : '',
      issueDescription: (status === 'in_repair' || status === 'broken' || status === 'retired') ? issueDescription.trim() : '',
      repairSentDate: status === 'in_repair' ? (repairSentDate || todayStr) : '',
      repairExpectedDate: status === 'in_repair' ? repairExpectedDate : '',
      repairSentBy: status === 'in_repair' ? (repairSentBy.trim() || currentUser) : '',
      repairEstimatedCost: status === 'in_repair' ? repairEstimatedCost.trim() : '',
      note: note.trim(),
      imageFiles: imageFiles.length > 0 ? imageFiles : undefined,
      existingImageUrls: existingImageUrls.length > 0 ? existingImageUrls : undefined,
      user: currentUser
    };

    onSave(formData, toolToEdit ? toolToEdit.id : null);
  };

  const getStatusIcon = (st) => {
    if (st === 'usable') return <CheckCircle2 className="w-4 h-4" />;
    if (st === 'in_use') return <User className="w-4 h-4" />;
    if (st === 'in_repair') return <Wrench className="w-4 h-4" />;
    if (st === 'broken') return <AlertTriangle className="w-4 h-4" />;
    return <Archive className="w-4 h-4" />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-6 border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              {duplicateSource ? (
                <>
                  <Copy className="w-5 h-5 text-orange-400" />
                  <span>เพิ่มเครื่องรุ่นเดียวกัน (คัดลอกจาก {duplicateSource.id})</span>
                </>
              ) : toolToEdit ? (
                <>
                  <Wrench className="w-5 h-5 text-orange-400" />
                  <span>แก้ไขข้อมูลเครื่องมือช่าง [{toolToEdit.id}]</span>
                </>
              ) : (
                <>
                  <Wrench className="w-5 h-5 text-orange-400" />
                  <span>ลงทะเบียนเครื่องมือช่างใหม่ (นับรายเครื่อง)</span>
                </>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {duplicateSource
                ? 'ระบบคัดลอกประเภท ยี่ห้อ และรูปภาพให้แล้ว — เลือกสถานะของเครื่องนี้ (เช่น ส่งซ่อม/เสีย/ใช้งานได้) แล้วกดบันทึกได้เลย'
                : 'ลงทะเบียนแยกรายตัว (1 ตัว = 1 รหัส QR) จัดกลุ่มตามประเภทเครื่องมือ และติดตามสถานะซ่อมบำรุง'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. STATUS SELECTION (Prominent & First-class) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              สถานะเครื่องมือปัจจุบัน <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {TOOL_STATUS_ORDER.map(st => {
                const info = TOOL_STATUS_MAP[st];
                const active = status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition active:scale-95 ${
                      active
                        ? `${info.solid} border-transparent shadow-md`
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {getStatusIcon(st)}
                    <span className="text-[11px] leading-tight text-center">{info.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500">
              {TOOL_STATUS_MAP[status]?.description}
            </div>

            {/* Conditional: IN USE (Checked Out by Worker) */}
            {status === 'in_use' && (
              <div className="mt-2 p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-2.5">
                <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-blue-600" />
                  <span>ข้อมูลผู้เบิกใช้งาน</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-900 mb-1">
                    ชื่อช่าง / ผู้ถือเครื่อง <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    list="tool-holder-members"
                    placeholder="ระบุชื่อช่างที่เบิกเครื่องไปใช้..."
                    value={holder}
                    onChange={(e) => setHolder(e.target.value)}
                    className="w-full text-sm bg-white border border-blue-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <datalist id="tool-holder-members">
                    {teamMembers.map((m, idx) => (
                      <option key={idx} value={m.name} />
                    ))}
                  </datalist>
                  {teamMembers.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {teamMembers.map((m, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setHolder(m.name)}
                          className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                            holder === m.name
                              ? 'bg-blue-600 text-white border-blue-600 font-bold'
                              : 'bg-white hover:bg-blue-100 text-blue-800 border-blue-200'
                          }`}
                        >
                          {m.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Conditional: IN REPAIR */}
            {status === 'in_repair' && (
              <div className="mt-2 p-3.5 bg-amber-50 border border-amber-300 rounded-xl space-y-3">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-amber-600" />
                  <span>รายละเอียดการส่งซ่อม</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      ส่งซ่อมที่ไหน (ชื่อร้าน / ศูนย์บริการ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      list="known-repair-shops"
                      placeholder="เช่น ร้านช่างสมชาย บางบัวทอง, ศูนย์ Bosch"
                      value={repairShop}
                      onChange={(e) => setRepairShop(e.target.value)}
                      className="w-full text-sm bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                    <datalist id="known-repair-shops">
                      {knownRepairShops.map((shop, i) => (
                        <option key={i} value={shop} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      อาการเสีย / รายการซ่อม
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น สวิตช์ค้าง, เฟืองรูด, เปิดไม่ติด"
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      className="w-full text-sm bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>วันที่ส่งซ่อม</span>
                    </label>
                    <input
                      type="date"
                      value={repairSentDate}
                      onChange={(e) => setRepairSentDate(e.target.value)}
                      className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      ผู้ส่งซ่อม
                    </label>
                    <input
                      type="text"
                      placeholder="ชื่อคนนำส่งซ่อม"
                      value={repairSentBy}
                      onChange={(e) => setRepairSentBy(e.target.value)}
                      className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>เบอร์โทรร้าน (ถ้ามี)</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="08x-xxx-xxxx"
                      value={repairShopPhone}
                      onChange={(e) => setRepairShopPhone(e.target.value)}
                      className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      กำหนดนัดรับคืน (ถ้ามี)
                    </label>
                    <input
                      type="date"
                      value={repairExpectedDate}
                      onChange={(e) => setRepairExpectedDate(e.target.value)}
                      className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-950 mb-1">
                      ประเมินค่าซ่อม (บาท - ถ้ามี)
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น 850"
                      value={repairEstimatedCost}
                      onChange={(e) => setRepairEstimatedCost(e.target.value)}
                      className="w-full text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Conditional: BROKEN */}
            {status === 'broken' && (
              <div className="mt-2 p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-2">
                <div className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>อาการเสีย (ยังไม่ส่งซ่อม)</span>
                </div>
                <input
                  type="text"
                  placeholder="ระบุอาการเสียเบื้องต้น เช่น ไฟไม่เข้า, มอเตอร์มีกลิ่นไหม้, สายไฟขาด..."
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full text-sm bg-white border border-red-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                />
              </div>
            )}

            {/* Conditional: RETIRED */}
            {status === 'retired' && (
              <div className="mt-2 p-3.5 bg-slate-100 border border-slate-300 rounded-xl space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Archive className="w-4 h-4 text-slate-600" />
                  <span>สาเหตุที่ปลดระวาง / ซ่อมไม่ได้</span>
                </div>
                <input
                  type="text"
                  placeholder="เช่น ค่าซ่อมแพงกว่าซื้อใหม่, อะไหล่เลิกผลิต, เครื่องชำรุดถาวร..."
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-slate-500"
                />
              </div>
            )}
          </div>

          {/* 2. TOOL GROUP / TYPE (For grouping all drills together!) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              กลุ่ม / ประเภทเครื่องมือ (ใช้จัดรวมเครื่องชนิดเดียวกัน เช่น สว่านทั้งหมด) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="tool-type-suggestions"
              placeholder="พิมพ์หรือเลือกด้านล่าง เช่น สว่าน, หินเจียร / ลูกหมู, เครื่องเชื่อม..."
              value={toolType}
              onChange={(e) => setToolType(e.target.value)}
              className="w-full text-sm font-semibold bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
            <datalist id="tool-type-suggestions">
              {toolTypeOptions.map((t, i) => (
                <option key={i} value={t} />
              ))}
            </datalist>
            <div className="flex flex-wrap gap-1.5">
              {toolTypeOptions.slice(0, 12).map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setToolType(t)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                    toolType === t
                      ? 'bg-orange-600 text-white border-orange-600 font-bold shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 3. NAME, ID, BRAND, SERIAL */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ชื่อเรียกเครื่องมือ (ระบุเลขเครื่องได้ เช่น #1, #2) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="เช่น สว่านโรตารี่ Bosch GBH 2-26 #1"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รหัสเครื่อง (ID)
              </label>
              <input
                type="text"
                placeholder="เว้นว่าง = TL-001 อัตโนมัติ"
                value={customId}
                onChange={(e) => setCustomId(e.target.value)}
                disabled={!!toolToEdit}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono focus:ring-2 focus:ring-orange-500 disabled:bg-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ยี่ห้อ / รุ่น (ถ้ามี)
              </label>
              <input
                type="text"
                placeholder="เช่น Bosch GBH 2-26, Makita HR2470"
                value={brandModel}
                onChange={(e) => setBrandModel(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                หมายเลขเครื่อง / Serial No. (ถ้ามี)
              </label>
              <input
                type="text"
                placeholder="เช่น SN-001234 หรือ ตำหนิประจำเครื่อง"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>
          </div>

          {/* 4. LOCATION & GPS */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
                <span>
                  {status === 'in_repair'
                    ? 'สถานที่จัดเก็บปกติ (ก่อนส่งซ่อม / เมื่อซ่อมเสร็จ)'
                    : status === 'in_use'
                    ? 'ไซต์งาน / สถานที่ที่นำไปใช้งาน'
                    : 'สถานที่จัดเก็บเครื่องปัจจุบัน'}
                </span>
              </label>

              <button
                type="button"
                onClick={handleGetGps}
                disabled={gpsLoading}
                className="flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-2 py-0.5 rounded-lg transition active:scale-95 disabled:opacity-50"
              >
                <Navigation className={`w-3 h-3 text-emerald-600 ${gpsLoading ? 'animate-spin' : ''}`} />
                <span>{gpsLoading ? 'กำลังค้นหา...' : '📍 ดึงพิกัด GPS'}</span>
              </button>
            </div>

            <input
              type="text"
              list="tool-location-options"
              placeholder="ระบุสถานที่ เช่น โกดังใหญ่ ( ออฟฟิศ ), ไซต์งาน..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
            <datalist id="tool-location-options">
              {locations.map((l, i) => (
                <option key={i} value={l} />
              ))}
            </datalist>

            <div className="flex flex-wrap gap-1 mt-1.5">
              {locations.map((l, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLocation(l)}
                  className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                    location === l
                      ? 'bg-orange-600 text-white border-orange-600 font-bold shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {gpsData && (
              <div className="mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between text-xs text-emerald-800">
                <span className="font-mono text-[11px] truncate">
                  GPS: {gpsData.lat}, {gpsData.lng} (±{gpsData.accuracy}m)
                </span>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <a
                    href={`https://www.google.com/maps?q=${gpsData.lat},${gpsData.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-700 underline font-bold flex items-center gap-0.5"
                  >
                    <span>Maps</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <button type="button" onClick={() => setGpsData(null)} className="text-[10px] text-slate-400 hover:text-red-500 font-bold">✕</button>
                </div>
              </div>
            )}
            {gpsError && (
              <div className="mt-1 text-[11px] text-red-600 bg-red-50 p-1.5 rounded border border-red-200">
                {gpsError}
              </div>
            )}
          </div>

          {/* 5. MULTI-PHOTO UPLOAD */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-orange-500" />
              <span className="text-xs font-bold text-slate-800">
                รูปถ่ายเครื่องมือ / สภาพเครื่อง / ใบรับซ่อม
              </span>
              <span className="text-xs text-slate-400">
                ({imagePreviews.length}/{MAX_IMAGES} รูป)
              </span>
            </div>

            {imagePreviews.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {imagePreviews.map((src, idx) => (
                  <div key={idx} className="relative w-[70px] h-[70px] sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm shrink-0">
                    <img src={src} alt={`รูป ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center shadow leading-none hover:bg-red-600"
                      title="ลบรูปนี้"
                    >
                      ✕
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 text-[9px] text-center bg-orange-600 text-white py-0.5 font-bold">รูปหลัก</span>
                    )}
                  </div>
                ))}
                {imagePreviews.length < MAX_IMAGES && (
                  <label className="w-[70px] h-[70px] sm:w-20 sm:h-20 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition shrink-0">
                    <span className="text-xl leading-none text-slate-400">+</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">เพิ่มรูป</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageFilesChange} className="hidden" />
                  </label>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 text-slate-400 py-1">
                <ImageIcon className="w-9 h-9 text-slate-200 shrink-0" />
                <span className="text-xs">ยังไม่มีรูปภาพ — ถ่ายรูปเครื่องมือหรือเลือกรูปจากอัลบั้มได้เลย</span>
              </div>
            )}

            {imagePreviews.length < MAX_IMAGES && (
              <div className="flex flex-wrap gap-2">
                <label className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer shadow-sm transition active:scale-95">
                  <Camera className="w-4 h-4" />
                  <span>{imagePreviews.length > 0 ? 'ถ่ายรูปเพิ่ม' : 'ถ่ายรูปด้วยกล้อง'}</span>
                  <input type="file" accept="image/*" capture="environment" multiple onChange={handleImageFilesChange} className="hidden" />
                </label>
                <label className="flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer border border-slate-300 transition active:scale-95">
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span>{imagePreviews.length > 0 ? 'เลือกรูปเพิ่ม' : 'เลือกรูปจากเครื่อง'}</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageFilesChange} className="hidden" />
                </label>
              </div>
            )}
          </div>

          {/* 6. NOTE */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              หมายเหตุ / อุปกรณ์เสริมในกล่อง (ถ้ามี)
            </label>
            <textarea
              rows={2}
              placeholder="เช่น พร้อมกล่อง, แบตเตอรี่ 2 ก้อน + แท่นชาร์จ, ดอกเจาะปูน..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          {/* QR Info Banner */}
          {!toolToEdit && (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-3 text-xs text-amber-800">
              <QrCode className="w-6 h-6 text-orange-600 shrink-0" />
              <div>
                <div className="font-bold">สร้าง QR Code ประจำตัวเครื่องให้อัตโนมัติ</div>
                <div className="text-[11px] text-amber-700">สามารถพิมพ์สติ๊กเกอร์ไปแปะที่ตัวสว่าน/กล่องเครื่องมือ เพื่อสแกนแจ้งเสียหรือส่งซ่อมได้ทันที</div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 text-xs font-semibold bg-orange-600 hover:bg-orange-500 disabled:bg-orange-400 text-white rounded-lg shadow-md shadow-orange-600/20 transition flex items-center gap-1.5 active:scale-95"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>
                    {toolToEdit
                      ? 'บันทึกการแก้ไข'
                      : duplicateSource
                      ? 'บันทึกเพิ่มอีกเครื่อง (+QR)'
                      : 'บันทึกและสร้าง QR เครื่องมือ'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
