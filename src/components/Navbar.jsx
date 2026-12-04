import React, { useState } from 'react';
import { 
  CheckSquare, 
  Boxes, 
  QrCode, 
  PlusCircle, 
  History, 
  Settings, 
  UserCheck, 
  Menu,
  X,
  HardHat,
  LogOut,
  LogIn,
  ShieldCheck,
  Smartphone,
  RotateCw,
  Wrench,
  Eye
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  authUser,
  onOpenLogin,
  onLogout,
  lowStockCount,
  toolsAlertCount = 0,
  branding = {},
  openAddModal,
  openScanModal,
  openMobileShareModal,
  serverOnline = true,
  dbStatus = {},
  onReconnect,
  onRefresh,
  isRefreshing = false
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoggedIn = Boolean(authUser);
  // Settings & admin privileges strictly reserved for ยุทธการ คำกลอน only
  const isAdmin = Boolean(
    authUser && (
      (authUser.name || '').replace(/\s+/g, ' ').trim() === 'ยุทธการ คำกลอน' ||
      authUser.id === 'TM-01'
    )
  );
  const siteTitle = branding?.siteTitle || 'ItemBase';
  const isCloudHost = typeof window !== 'undefined' && (window.location.hostname.includes('onrender.com') || !window.location.hostname.includes('localhost'));

  const navItems = [
    ...(isLoggedIn ? [{ id: 'tasks', label: 'งานของทีม', icon: CheckSquare }] : []),
    { 
      id: 'catalog', 
      label: 'คลังวัสดุอุปกรณ์', 
      icon: Boxes, 
      badge: lowStockCount > 0 ? lowStockCount : null,
      badgeColor: 'bg-red-500'
    },
    { 
      id: 'tools', 
      label: 'เครื่องมือช่าง', 
      icon: Wrench, 
      badge: toolsAlertCount > 0 ? toolsAlertCount : null,
      badgeColor: 'bg-amber-500'
    },
    { id: 'logs', label: 'ประวัติเบิก-คืน', icon: History },
    ...(isAdmin ? [{ 
      id: 'settings', 
      label: 'ตั้งค่าระบบ', 
      icon: Settings,
      badge: 'แอดมิน',
      badgeColor: 'bg-orange-500'
    }] : [])
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-lg border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16">
          
          {/* Logo & Title */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={() => setActiveTab(isLoggedIn ? 'tasks' : 'catalog')}
          >
            {branding?.profileImage ? (
              <img 
                src={branding.profileImage} 
                alt="Logo" 
                className="w-9 h-9 rounded-xl object-cover border border-orange-400/40 shadow-md shadow-orange-500/20 shrink-0" 
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20 border border-orange-400/30 shrink-0">
                <HardHat className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <div className="font-extrabold text-base leading-tight flex items-center gap-1.5 whitespace-nowrap">
                <span className="tracking-tight text-white">{siteTitle}</span>
                {!isLoggedIn && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1">
                    <Eye className="w-2.5 h-2.5" />
                    <span>ผู้ชม</span>
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 hidden xl:block whitespace-nowrap">
                {isLoggedIn ? 'ระบบคลังวัสดุ • เครื่องมือช่าง • งานทีม' : 'โหมดผู้ชม • ดูคลังวัสดุและเครื่องมือช่าง'}
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 text-[10px] leading-none font-bold rounded-full text-white ${item.badgeColor || 'bg-red-500'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions & Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Online/Cloud Indicator */}
            {serverOnline ? (
              <div 
                className={`hidden 2xl:flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border whitespace-nowrap shrink-0 ${
                  dbStatus?.isCloud 
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400' 
                    : (isCloudHost ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-slate-800/80 border-slate-700 text-emerald-400')
                }`}
                title={dbStatus?.isCloud ? `เชื่อมต่อคลาวด์ถาวร (${dbStatus?.provider || 'MongoDB Atlas'})` : 'ออนไลน์'}
              >
                <span className={`w-2 h-2 rounded-full animate-pulse ${dbStatus?.isCloud ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                <span>{dbStatus?.isCloud ? 'คลาวด์' : 'ออนไลน์'}</span>
              </div>
            ) : (
              <button
                onClick={onReconnect}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold px-2 py-1.5 rounded-lg shadow animate-pulse whitespace-nowrap shrink-0"
                title="ขาดการเชื่อมต่อ คลิกเพื่อเชื่อมใหม่"
              >
                <span className="w-2 h-2 rounded-full bg-white"></span>
                <span className="hidden sm:inline">เชื่อมใหม่</span>
              </button>
            )}

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className={`flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium px-2.5 py-2 rounded-lg border border-slate-700 shadow whitespace-nowrap shrink-0 transition active:scale-95 ${
                isRefreshing ? 'opacity-70 cursor-wait' : ''
              }`}
              title="รีเฟรชข้อมูลล่าสุด"
            >
              <RotateCw className={`w-3.5 h-3.5 text-orange-400 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">รีเฟรช</span>
            </button>

            {/* Logged-in Only Action Buttons (Scan QR & Add New) */}
            {isLoggedIn && (
              <>
                <button
                  onClick={openScanModal}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-2.5 py-2 rounded-lg shadow whitespace-nowrap shrink-0 transition active:scale-95"
                  title="เปิดกล้องสแกน QR Code"
                >
                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden lg:inline">สแกน QR</span>
                </button>

                <button
                  onClick={openAddModal}
                  className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold px-2.5 py-2 rounded-lg shadow whitespace-nowrap shrink-0 transition active:scale-95"
                  title={activeTab === 'tools' ? 'ลงทะเบียนเครื่องมือใหม่' : 'ลงทะเบียนของใหม่'}
                >
                  <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden lg:inline">{activeTab === 'tools' ? 'เพิ่มเครื่องมือ' : 'ลงของใหม่'}</span>
                </button>
              </>
            )}

            {/* Mobile Link Quick Button */}
            <button
              onClick={openMobileShareModal}
              className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold px-2.5 py-2 rounded-lg shadow whitespace-nowrap shrink-0 transition active:scale-95"
              title="ลิงก์ / QR เปิดบนมือถือ"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">ลิงก์มือถือ</span>
            </button>

            {/* Auth Area: Logged-in User Badge OR Guest Login Button */}
            <div className="flex items-center gap-1.5 border-l border-slate-700 pl-2 shrink-0">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-xl px-2 py-1 text-xs shrink-0">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 overflow-hidden ${
                      isAdmin 
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {isAdmin && branding?.profileImage ? (
                        <img src={branding.profileImage} alt={currentUser} className="w-full h-full object-cover" />
                      ) : isAdmin ? (
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                      ) : (
                        <UserCheck className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <div className="text-left max-w-[90px] sm:max-w-[125px] truncate hidden sm:block">
                      <div className="font-semibold text-slate-100 truncate leading-tight">{currentUser}</div>
                      <div className="text-[10px] text-slate-400 leading-tight truncate">
                        {isAdmin ? '👑 ผู้ควบคุมระบบ' : (authUser?.role || 'พนักงานในทีม')}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onLogout}
                    className="flex items-center gap-1 bg-red-600/10 hover:bg-red-600/20 text-red-400 hover:text-red-300 border border-red-500/30 text-xs font-semibold px-2.5 py-2 rounded-xl whitespace-nowrap shrink-0 transition active:scale-95"
                    title="ออกจากระบบ"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">ออก</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={onOpenLogin}
                  className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-md shadow-orange-600/20 whitespace-nowrap shrink-0 transition active:scale-95"
                  title="เข้าสู่ระบบสำหรับพนักงานที่มีรายชื่อในระบบ"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>เข้าสู่ระบบ</span>
                </button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-slate-300 hover:text-white shrink-0"
              aria-label="เปิดเมนู"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Quick Tab Bar (always visible on mobile for 1-tap switching!) */}
      <div className="md:hidden bg-slate-800/95 border-t border-slate-700/80 px-2 py-1.5 flex items-center gap-1 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                isActive ? 'bg-orange-500 text-white shadow' : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
              {item.badge && (
                <span className={`px-1.5 py-0.5 text-[9px] leading-none font-bold rounded-full text-white ${item.badgeColor || 'bg-red-500'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-800 border-t border-slate-700 px-4 pt-2 pb-4 space-y-2">
          <div className="space-y-1">
            <button
              onClick={() => {
                if (onRefresh) onRefresh();
                setMobileMenuOpen(false);
              }}
              disabled={isRefreshing}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-700 transition"
            >
              <RotateCw className={`w-5 h-5 text-orange-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'กำลังรีเฟรชข้อมูล...' : 'รีเฟรชข้อมูลล่าสุด'}</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openMobileShareModal();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-teal-300 hover:bg-slate-700 transition"
            >
              <Smartphone className="w-5 h-5" />
              <span>ลิงก์เปิดบนมือถือ / แท็บเล็ต</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-700 flex items-center justify-between">
            {isLoggedIn ? (
              <>
                <div className="text-xs text-slate-300">
                  เข้าสู่ระบบโดย: <b className="text-white">{currentUser}</b>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="text-xs text-red-400 flex items-center gap-1 font-semibold hover:underline"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>ออกจากระบบ</span>
                </button>
              </>
            ) : (
              <>
                <div className="text-xs text-sky-300 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  <span>กำลังดูในโหมดผู้ชม</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                  className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>เข้าสู่ระบบ</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
