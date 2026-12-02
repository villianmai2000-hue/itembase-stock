// Format ISO timestamp to Thai Date Time
export function formatThaiDateTime(isoString) {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;

    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];

    const day = d.getDate();
    const month = thaiMonths[d.getMonth()];
    const year = d.getFullYear() + 543; // Buddhist Era
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');

    return `${day} ${month} ${year}, ${hours}:${minutes} น.`;
  } catch (e) {
    return isoString;
  }
}

// Format Date Only
export function formatThaiDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;

    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];

    const day = d.getDate();
    const month = thaiMonths[d.getMonth()];
    const year = d.getFullYear() + 543;

    return `${day} ${month} ${year}`;
  } catch (e) {
    return dateStr;
  }
}

// Priority translations and styles
export const PRIORITY_MAP = {
  urgent: {
    label: 'ด่วนที่สุด',
    bg: 'bg-red-100 text-red-800 border-red-200',
    dot: 'bg-red-500'
  },
  high: {
    label: 'ด่วน',
    bg: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500'
  },
  normal: {
    label: 'ปกติ',
    bg: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500'
  },
  low: {
    label: 'ไม่เร่งด่วน',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400'
  }
};

// Task Status translations and styles
export const STATUS_MAP = {
  todo: {
    label: 'รอดำเนินการ',
    color: 'border-amber-400 bg-amber-50/50',
    badge: 'bg-amber-100 text-amber-800'
  },
  in_progress: {
    label: 'กำลังดำเนินการ',
    color: 'border-blue-400 bg-blue-50/50',
    badge: 'bg-blue-100 text-blue-800'
  },
  review: {
    label: 'รอตรวจสอบ/ทดสอบ',
    color: 'border-purple-400 bg-purple-50/50',
    badge: 'bg-purple-100 text-purple-800'
  },
  done: {
    label: 'เสร็จสมบูรณ์',
    color: 'border-emerald-400 bg-emerald-50/50',
    badge: 'bg-emerald-100 text-emerald-800'
  }
};

// Log Type translations
export const LOG_TYPE_MAP = {
  issue: { label: 'เบิกของตัดสต็อก', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  return: { label: 'ส่งคืนของเข้าสต็อก', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  audit: { label: 'สแกนตรวจนับสต็อก', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  in: { label: 'รับของเข้า', color: 'bg-teal-100 text-teal-800 border-teal-200' },
  out: { label: 'เบิกจ่ายทั่วไป', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  move: { label: 'ย้ายสถานที่จัดเก็บ', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  add: { label: 'ลงทะเบียนใหม่', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  edit: { label: 'แก้ไขข้อมูล', color: 'bg-slate-100 text-slate-800 border-slate-200' },
  tool_add: { label: 'ลงทะเบียนเครื่องมือ', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  tool_status: { label: 'เปลี่ยนสถานะเครื่องมือ', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  tool_repair: { label: 'ส่งซ่อมเครื่องมือ', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  tool_return: { label: 'รับคืน/ซ่อมเสร็จ', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
};

// Tool Status translations & visual tokens
export const TOOL_STATUS_MAP = {
  usable: {
    label: 'ใช้งานได้',
    shortLabel: 'ใช้งานได้',
    description: 'สภาพพร้อมใช้งาน อยู่ในคลัง/ไซต์งาน',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    solid: 'bg-emerald-600 text-white',
    dot: 'bg-emerald-500',
    cardBg: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
    ring: 'ring-emerald-500 border-emerald-400 bg-emerald-50'
  },
  in_use: {
    label: 'กำลังใช้งาน',
    shortLabel: 'กำลังใช้งาน',
    description: 'ช่างเบิกออกไปใช้งานหน้างานอยู่',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
    solid: 'bg-blue-600 text-white',
    dot: 'bg-blue-500',
    cardBg: 'bg-blue-50/70 border-blue-200 text-blue-900',
    ring: 'ring-blue-500 border-blue-400 bg-blue-50'
  },
  in_repair: {
    label: 'ส่งซ่อม',
    shortLabel: 'ส่งซ่อม',
    description: 'ส่งซ่อมอยู่ที่ร้านซ่อม / ศูนย์บริการ',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    solid: 'bg-amber-500 text-white',
    dot: 'bg-amber-500',
    cardBg: 'bg-amber-50/80 border-amber-300 text-amber-950',
    ring: 'ring-amber-500 border-amber-400 bg-amber-50'
  },
  broken: {
    label: 'เสีย (ยังไม่ซ่อม)',
    shortLabel: 'เสียยังไม่ซ่อม',
    description: 'เครื่องเสีย/ชำรุด รอส่งซ่อม',
    badge: 'bg-red-100 text-red-800 border-red-300',
    solid: 'bg-red-600 text-white',
    dot: 'bg-red-500',
    cardBg: 'bg-red-50/80 border-red-200 text-red-950',
    ring: 'ring-red-500 border-red-400 bg-red-50'
  },
  retired: {
    label: 'ปลดระวาง / ซ่อมไม่ได้',
    shortLabel: 'ปลดระวาง',
    description: 'ชำรุดถาวร ซ่อมไม่คุ้ม หรือเลิกใช้งานแล้ว',
    badge: 'bg-slate-200 text-slate-700 border-slate-300',
    solid: 'bg-slate-600 text-white',
    dot: 'bg-slate-500',
    cardBg: 'bg-slate-100/90 border-slate-300 text-slate-700',
    ring: 'ring-slate-500 border-slate-400 bg-slate-100'
  }
};

export const TOOL_STATUS_ORDER = ['usable', 'in_use', 'in_repair', 'broken', 'retired'];

export const DEFAULT_TOOL_TYPES = [
  'สว่าน',
  'หินเจียร / ลูกหมู',
  'เครื่องสกัด / แย็กปูน',
  'เครื่องเชื่อม / ตู้เชื่อม',
  'ไฟเบอร์ตัดเหล็ก / แท่นตัด',
  'เลื่อยวงเดือน / จิ๊กซอว์',
  'เครื่องเป่าลมร้อน / โบลเวอร์',
  'เครื่องวัดระดับเลเซอร์',
  'เครื่องฉีดน้ำแรงดันสูง',
  'วิทยุสื่อสาร',
  'ปั๊มลม / เครื่องปั่นไฟ',
  'เครื่องมือช่างอื่นๆ'
];

// Calculate days elapsed since a YYYY-MM-DD or ISO date string
export function getDaysSince(dateStr) {
  if (!dateStr) return null;
  try {
    const start = new Date(dateStr);
    if (isNaN(start.getTime())) return null;
    const now = new Date();
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.floor((today - startDay) / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  } catch {
    return null;
  }
}
