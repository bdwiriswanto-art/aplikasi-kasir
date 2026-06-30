/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { InputPenjualanForm } from './components/InputPenjualanForm';
import { InputSupplierForm } from './components/InputSupplierForm';
import { MonthlyReport } from './components/MonthlyReport';
import { DailyStockWidget } from './components/DailyStockWidget';
import { ClipboardList, LayoutDashboard, Clock, Truck } from 'lucide-react';
import logoUrl from './assets/logo.jpeg';

export default function App() {
  const [activeTab, setActiveTab] = useState<'input-penjualan' | 'input-supplier' | 'report'>('input-penjualan');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gradient-to-br from-slate-50 to-slate-100 font-sans print:h-auto print:bg-white print:overflow-visible overflow-hidden selection:bg-blue-100 selection:text-blue-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[260px] bg-white/80 backdrop-blur-xl border-r border-slate-200/60 text-slate-800 flex-col justify-between p-6 shrink-0 print:hidden shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
                <img src={logoUrl} alt="Logo" className="w-8 h-8 object-contain mix-blend-multiply" />
              </div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-transparent">BRINA</h1>
            </div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">Sistem Input Harian</p>
          </div>
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('input-penjualan')}
              className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
                activeTab === 'input-penjualan'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <ClipboardList className={`w-5 h-5 ${activeTab === 'input-penjualan' ? 'text-blue-100' : 'text-slate-400'}`} />
              <span>Input Penjualan</span>
            </button>
            <button
              onClick={() => setActiveTab('input-supplier')}
              className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
                activeTab === 'input-supplier'
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Truck className={`w-5 h-5 ${activeTab === 'input-supplier' ? 'text-orange-100' : 'text-slate-400'}`} />
              <span>Input Supplier</span>
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
                activeTab === 'report'
                  ? 'bg-slate-800 text-white shadow-md shadow-slate-800/20 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className={`w-5 h-5 ${activeTab === 'report' ? 'text-slate-300' : 'text-slate-400'}`} />
              <span>Laporan Bulanan</span>
            </button>
          </nav>
        </div>
        <div className="border-t border-slate-200/60 pt-6">
          <div className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-sm shrink-0">A</div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Admin Toko</p>
              <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Sistem Online
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 md:p-8 gap-4 md:gap-6 overflow-hidden print:p-0 print:overflow-visible">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-slate-200/60 shadow-sm shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-100">
              <img src={logoUrl} alt="Logo" className="w-7 h-7 object-contain mix-blend-multiply" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-transparent leading-tight">BRINA</h1>
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Sistem Input</p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-sm shrink-0">A</div>
        </header>

        {/* Status Header */}
        <header className="flex flex-col sm:flex-row justify-between sm:items-center bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200/60 shadow-sm shrink-0 gap-4 print:hidden">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-slate-500 uppercase tracking-widest font-bold">Status Koneksi</span>
            <div className="flex items-center gap-2.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg w-fit border border-green-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs font-semibold">Terhubung ke Server</span>
            </div>
          </div>
          <div className="sm:text-right border-t sm:border-t-0 border-slate-100 pt-4 sm:pt-0">
            <p className="text-sm font-bold text-slate-800">
              {currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-slate-500 font-mono font-medium flex items-center sm:justify-end gap-1.5 mt-1 bg-slate-50 px-2 py-1 rounded-md w-fit sm:ml-auto border border-slate-100">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
            </p>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto print:overflow-visible pb-24 md:pb-0 scrollbar-hide">
          <div className="print:hidden">
            <DailyStockWidget />
          </div>
          <div className="mt-6">
            {activeTab === 'input-penjualan' && <InputPenjualanForm />}
            {activeTab === 'input-supplier' && <InputSupplierForm />}
            {activeTab === 'report' && <MonthlyReport />}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200/60 flex justify-around p-2 pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.04)] print:hidden z-50">
        <button
          onClick={() => setActiveTab('input-penjualan')}
          className={`flex flex-col items-center gap-1 p-2 w-full rounded-xl transition-all duration-200 ${
            activeTab === 'input-penjualan' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all duration-200 ${activeTab === 'input-penjualan' ? 'bg-blue-50 shadow-sm' : 'bg-transparent'}`}>
            <ClipboardList className="w-5 h-5" />
          </div>
          <span className={`text-[10px] ${activeTab === 'input-penjualan' ? 'font-bold' : 'font-medium'}`}>Penjualan</span>
        </button>
        <button
          onClick={() => setActiveTab('input-supplier')}
          className={`flex flex-col items-center gap-1 p-2 w-full rounded-xl transition-all duration-200 ${
            activeTab === 'input-supplier' ? 'text-orange-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all duration-200 ${activeTab === 'input-supplier' ? 'bg-orange-50 shadow-sm' : 'bg-transparent'}`}>
            <Truck className="w-5 h-5" />
          </div>
          <span className={`text-[10px] ${activeTab === 'input-supplier' ? 'font-bold' : 'font-medium'}`}>Supplier</span>
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex flex-col items-center gap-1 p-2 w-full rounded-xl transition-all duration-200 ${
            activeTab === 'report' ? 'text-slate-800' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all duration-200 ${activeTab === 'report' ? 'bg-slate-100 shadow-sm' : 'bg-transparent'}`}>
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <span className={`text-[10px] ${activeTab === 'report' ? 'font-bold' : 'font-medium'}`}>Laporan</span>
        </button>
      </nav>
    </div>
  );
}

