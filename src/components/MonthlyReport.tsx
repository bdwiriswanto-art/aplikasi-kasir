import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { DailySale } from '../types';
import { FileText, Loader2 } from 'lucide-react';

export function MonthlyReport() {
  const [sales, setSales] = useState<DailySale[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Get unique months for filter
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    const q = query(collection(db, 'sales'), orderBy('tgl', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: DailySale[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as DailySale);
      });
      setSales(data);
      
      if (data.length > 0 && !selectedMonth) {
        // Set to most recent month by default
        const mostRecent = data[0].tgl.substring(0, 7); // YYYY-MM
        setSelectedMonth(mostRecent);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedMonth]);

  const uniqueMonths = Array.from(new Set(sales.map(s => s.tgl.substring(0, 7)))).sort().reverse();
  
  const filteredSales = sales.filter(s => selectedMonth ? s.tgl.startsWith(selectedMonth) : true);

  // Totals for the month
  const totalOrderQty = filteredSales.reduce((sum, item) => sum + item.order.qty, 0);
  const totalOrderRp = filteredSales.reduce((sum, item) => sum + item.order.total, 0);
  const totalJualQty = filteredSales.reduce((sum, item) => sum + item.jual.qty, 0);
  const totalJualRp = filteredSales.reduce((sum, item) => sum + item.jual.total, 0);
  const totalSubtotal = filteredSales.reduce((sum, item) => sum + item.subtotal, 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-neutral-500">Memuat data laporan...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-slate-200/60">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-50 text-blue-600 rounded-xl shadow-sm border border-blue-50">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Laporan Bulanan</h2>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-0.5">Rekapitulasi Transaksi</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100 w-full sm:w-auto">
          <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest pl-2">Filter:</label>
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full sm:w-44 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
          >
            <option value="">Semua Bulan</option>
            {uniqueMonths.map(m => {
              const date = new Date(m + '-01');
              const label = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
              return <option key={m} value={m}>{label}</option>
            })}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-200/60 border-b-4 border-b-orange-400 flex flex-col justify-between">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-2">Total Masuk (KG)</p>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{totalOrderQty}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-2xl shadow-sm border border-orange-100 border-b-4 border-b-orange-500 flex flex-col justify-between">
          <p className="text-[10px] font-extrabold text-orange-600 uppercase tracking-widest mb-2">Total Pengeluaran</p>
          <p className="text-xl md:text-2xl font-black text-orange-700 tracking-tight leading-none break-words">Rp {totalOrderRp.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-200/60 border-b-4 border-b-indigo-400 flex flex-col justify-between">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-2">Total Keluar (KG)</p>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{totalJualQty}</p>
        </div>
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl shadow-sm border border-indigo-100 border-b-4 border-b-indigo-500 flex flex-col justify-between">
          <p className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest mb-2">Total Pendapatan</p>
          <p className="text-xl md:text-2xl font-black text-indigo-700 tracking-tight leading-none break-words">Rp {totalJualRp.toLocaleString('id-ID')}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th rowSpan={2} className="px-4 py-3 bg-slate-50 text-left font-bold text-slate-600 uppercase border-r border-slate-200 text-xs">TGL</th>
                <th colSpan={4} className="px-4 py-2 bg-orange-50 text-center font-bold text-orange-800 uppercase border-r border-slate-200 border-b border-orange-200 text-xs">PEMBELIAN / MASUK</th>
                <th colSpan={4} className="px-4 py-2 bg-indigo-50 text-center font-bold text-indigo-800 uppercase border-r border-slate-200 border-b border-indigo-200 text-xs">PENJUALAN / KELUAR</th>
                <th rowSpan={2} className="px-4 py-3 bg-slate-50 text-right font-bold text-slate-600 uppercase border-r border-slate-200 text-xs">STOK (KG)</th>
                <th rowSpan={2} className="px-4 py-3 bg-slate-50 text-right font-bold text-slate-600 uppercase border-r border-slate-200 text-xs">SUBTOTAL</th>
                <th rowSpan={2} className="px-4 py-3 bg-slate-50 text-left font-bold text-slate-600 uppercase text-xs">SUPPLIER / PEMBELI</th>
              </tr>
              <tr>
                <th className="px-3 py-2 bg-orange-50/50 text-left font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">NAMA</th>
                <th className="px-3 py-2 bg-orange-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">QTY (KG)</th>
                <th className="px-3 py-2 bg-orange-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">HARGA</th>
                <th className="px-3 py-2 bg-orange-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">TOTAL</th>
                
                <th className="px-3 py-2 bg-indigo-50/50 text-left font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">NAMA</th>
                <th className="px-3 py-2 bg-indigo-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">QTY (KG)</th>
                <th className="px-3 py-2 bg-indigo-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">HARGA</th>
                <th className="px-3 py-2 bg-indigo-50/50 text-right font-bold text-slate-500 uppercase border-r border-slate-200 text-xs">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-4 py-8 text-center text-slate-500">
                    Tidak ada data untuk bulan ini.
                  </td>
                </tr>
              ) : (
                filteredSales.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 text-slate-700">
                    <td className="px-4 py-3 whitespace-nowrap border-r border-slate-100">{item.tgl}</td>
                    
                    <td className="px-3 py-3 border-r border-slate-100">{item.order.nama || '-'}</td>
                    <td className="px-3 py-3 text-right border-r border-slate-100">{item.order.qty || '-'}</td>
                    <td className="px-3 py-3 text-right border-r border-slate-100">{item.order.harga ? item.order.harga.toLocaleString('id-ID') : '-'}</td>
                    <td className="px-3 py-3 text-right font-medium text-orange-600 border-r border-slate-100">{item.order.total ? item.order.total.toLocaleString('id-ID') : '-'}</td>
                    
                    <td className="px-3 py-3 border-r border-slate-100">{item.jual.nama || '-'}</td>
                    <td className="px-3 py-3 text-right border-r border-slate-100">{item.jual.qty || '-'}</td>
                    <td className="px-3 py-3 text-right border-r border-slate-100">{item.jual.harga ? item.jual.harga.toLocaleString('id-ID') : '-'}</td>
                    <td className="px-3 py-3 text-right font-medium text-indigo-600 border-r border-slate-100">{item.jual.total ? item.jual.total.toLocaleString('id-ID') : '-'}</td>
                    
                    <td className="px-4 py-3 text-right font-medium border-r border-slate-100">{item.stok}</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-600 border-r border-slate-100">{item.subtotal.toLocaleString('id-ID')}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate" title={item.keterangan}>{item.keterangan || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredSales.length > 0 && (
              <tfoot className="bg-slate-50 font-medium border-t-2 border-slate-200">
                <tr className="text-slate-800">
                  <td className="px-4 py-3 border-r border-slate-200 text-right font-bold" colSpan={2}>TOTAL</td>
                  <td className="px-3 py-3 text-right border-r border-slate-200 font-bold">{totalOrderQty}</td>
                  <td className="px-3 py-3 text-right border-r border-slate-200">-</td>
                  <td className="px-3 py-3 text-right text-orange-700 font-bold border-r border-slate-200">{totalOrderRp.toLocaleString('id-ID')}</td>
                  
                  <td className="px-3 py-3 border-r border-slate-200 text-right font-bold">TOTAL</td>
                  <td className="px-3 py-3 text-right border-r border-slate-200 font-bold">{totalJualQty}</td>
                  <td className="px-3 py-3 text-right border-r border-slate-200">-</td>
                  <td className="px-3 py-3 text-right text-indigo-700 font-bold border-r border-slate-200">{totalJualRp.toLocaleString('id-ID')}</td>
                  
                  <td className="px-4 py-3 text-right border-r border-slate-200">-</td>
                  <td className="px-4 py-3 text-right text-emerald-700 font-bold border-r border-slate-200">{totalSubtotal.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
