import { useState } from 'react';
import { 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  GitCompare
} from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  tabs, 
  isCollapsed, 
  setIsCollapsed, 
  isMobileOpen, 
  setIsMobileOpen,
  theme,
  setTheme,
  onOpenCompare 
}) {
  const isSidebarExpanded = !isCollapsed || isMobileOpen;

  return (
    <>
      {/* Mobile Header (Sticky on Top for mobile screens) */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-cyan-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            SPK Creator
          </span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-450 hover:text-zinc-200 transition-colors btn-tactile"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-black/75 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-zinc-950 border-r border-zinc-900 transition-all duration-300
          ${isMobileOpen ? 'w-64 translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'md:w-20' : 'md:w-64'}
          h-screen md:sticky
        `}
      >
        {/* Toggle Button for Desktop (Floating on edge) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex absolute top-[18px] -right-3.5 z-50 items-center justify-center w-7 h-7 rounded-full border border-zinc-900 bg-zinc-950 text-zinc-450 hover:text-white hover:bg-zinc-900 shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95"
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        {/* Sidebar Header (Desktop) */}
        <div className={`hidden md:flex items-center ${isSidebarExpanded ? 'justify-between px-5' : 'justify-center px-0'} h-16 border-b border-zinc-900`}>
          <div className="flex items-center overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-500/25 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className={`transition-all duration-300 overflow-hidden flex flex-col ${
              isSidebarExpanded ? 'max-w-[150px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
            }`}>
              <span className="font-bold text-sm bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent tracking-wide whitespace-nowrap">
                SPK CREATOR
              </span>
              <span className="text-[9px] text-zinc-550 font-bold tracking-wider uppercase whitespace-nowrap">
                Media Kampus
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileOpen(false); // Auto close drawer on mobile
                }}
                className={`w-full group flex items-center rounded-xl text-sm font-medium transition-all duration-200 relative btn-tactile
                  ${isSidebarExpanded ? 'px-4 py-3 justify-start' : 'p-3 justify-center'}
                  ${isActive 
                    ? 'bg-cyan-950/20 text-cyan-400 border border-cyan-900/35 shadow-inner' 
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30 border border-transparent'
                  }
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-500" />
                )}
                <TabIcon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 shrink-0 ${isActive ? 'text-cyan-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${
                  isSidebarExpanded ? 'max-w-[150px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
                }`}>
                  {tab.label}
                </span>

                {/* Desktop tooltip when collapsed */}
                {!isSidebarExpanded && (
                  <div className="hidden md:group-hover:block absolute left-full ml-4 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-100 text-xs font-semibold rounded-md shadow-md whitespace-nowrap z-50">
                    {tab.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Compare Button & Theme Selection */}
        <div className="px-3 py-3 border-t border-zinc-900 space-y-3 shrink-0">
          {/* Compare Button */}
          <button
            onClick={onOpenCompare}
            className={`w-full group flex items-center rounded-xl text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-900/30 border border-zinc-850 hover:border-zinc-800 transition-all cursor-pointer relative btn-tactile
              ${isSidebarExpanded ? 'px-4 py-3 justify-start' : 'p-3 justify-center'}
            `}
          >
            <GitCompare className="w-5 h-5 text-cyan-400 shrink-0" />
            <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${
              isSidebarExpanded ? 'max-w-[150px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
            }`}>
              Bandingkan Kandidat
            </span>
            {!isSidebarExpanded && (
              <div className="hidden md:group-hover:block absolute left-full ml-4 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-100 text-xs font-semibold rounded-md shadow-md whitespace-nowrap z-50">
                Bandingkan Kandidat
              </div>
            )}
          </button>

          {/* Theme Selector */}
          {isSidebarExpanded ? (
            <div className="space-y-1.5 px-1 animate-fadeIn">
              <span className="text-[9px] text-zinc-550 font-bold uppercase tracking-wider block">Tema Warna Aksen</span>
              <div className="flex gap-2.5">
                {[
                  { id: 'cyan', color: 'bg-cyan-500' },
                  { id: 'emerald', color: 'bg-emerald-500' },
                  { id: 'purple', color: 'bg-purple-500' },
                  { id: 'rose', color: 'bg-rose-500' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setTheme(item.id)}
                    className={`w-4 h-4 rounded-full ${item.color} border transition-all cursor-pointer hover:scale-110 active:scale-90 ${
                      theme === item.id 
                        ? 'scale-125 border-white shadow-lg shadow-white/10' 
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    title={`Aksen ${item.id}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 py-1">
              <div className="group relative">
                <button
                  className="w-5 h-5 rounded-full border border-zinc-800 cursor-pointer shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                  style={{
                    backgroundColor: theme === 'cyan' ? '#06b6d4' : theme === 'emerald' ? '#10b981' : theme === 'purple' ? '#a855f7' : '#f43f5e'
                  }}
                  title="Ganti Tema Warna"
                />
                {/* Popover on hover showing colors */}
                <div className="hidden group-hover:flex absolute left-full top-1/2 -translate-y-1/2 ml-4 p-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl gap-2 z-50 animate-scaleIn">
                  {[
                    { id: 'cyan', color: 'bg-cyan-500' },
                    { id: 'emerald', color: 'bg-emerald-500' },
                    { id: 'purple', color: 'bg-purple-500' },
                    { id: 'rose', color: 'bg-rose-500' }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => setTheme(item.id)}
                      className={`w-4 h-4 rounded-full ${item.color} border transition-all cursor-pointer hover:scale-110 ${
                        theme === item.id 
                          ? 'border-white scale-110 shadow' 
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      title={`Aksen ${item.id}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950 shrink-0">
          <div className={`flex items-center overflow-hidden ${isSidebarExpanded ? 'gap-3' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300 shrink-0 uppercase shadow-inner">
              SP
            </div>
            <div className={`transition-all duration-300 overflow-hidden flex flex-col min-w-0 ${
              isSidebarExpanded ? 'max-w-[150px] opacity-100' : 'max-w-0 opacity-0'
            }`}>
              <span className="text-xs font-semibold text-zinc-300 truncate">Admin Kampus</span>
              <span className="text-[10px] text-zinc-550 truncate font-semibold uppercase tracking-wider">SPK SAW & AHP</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
