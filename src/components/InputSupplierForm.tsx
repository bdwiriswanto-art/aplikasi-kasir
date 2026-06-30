import { useState, FormEvent } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DailySale } from '../types';
import { Save, AlertCircle, CheckCircle2, Truck } from 'lucide-react';
import { getTodayStr } from '../utils/dateUtils';

export function InputSupplierForm() {
  const [tgl, setTgl] = useState(getTodayStr());
  
  const [orderNama, setOrderNama] = useState('Putih Telur Mentah');
  const [orderQty, setOrderQty] = useState<number | ''>('');
  const [orderHarga, setOrderHarga] = useState<number | ''>('');
  
  const [keterangan, setKeterangan] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{type: 'success'|'error', text: string} | null>(null);

  const orderTotal = (Number(orderQty) || 0) * (Number(orderHarga) || 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tgl) {
      setMessage({ type: 'error', text: 'Mohon lengkapi tanggal.' });
      return;
    }
    
    setIsSubmitting(true);
    setMessage(null);
    
    try {
      const newRecord: Omit<DailySale, 'id'> = {
        tgl,
        order: {
          nama: orderNama,
          qty: Number(orderQty) || 0,
          harga: Number(orderHarga) || 0,
          total: orderTotal
        },
        jual: {
          nama: '',
          qty: 0,
          harga: 0,
          total: 0
        },
        stok: Number(orderQty) || 0,
        subtotal: 0,
        keterangan,
        createdAt: Date.now()
      };
      
      await addDoc(collection(db, 'sales'), newRecord);
      
      // Sync to Google Sheets
      try {
        const response = await fetch('/api/sync-sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: {
              type: 'supplier',
              date: tgl,
              item: orderNama,
              qty: Number(orderQty) || 0,
              price: Number(orderHarga) || 0,
              total: orderTotal,
              note: keterangan
            }
          })
        });
        const result = await response.json();
        if (result.spreadsheetUrl) {
           setMessage({ type: 'success', text: `Data order berhasil disimpan dan disinkronisasi ke Spreadsheet!` });
        } else {
           setMessage({ type: 'success', text: 'Data order berhasil disimpan (tanpa link spreadsheet).' });
        }
      } catch (e) {
        console.error('Failed to sync to sheets', e);
        setMessage({ type: 'success', text: 'Data order berhasil disimpan (gagal sinkronisasi).' });
      }
      
      setOrderQty(''); setOrderHarga('');
      setKeterangan('');
      
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan data.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col max-w-3xl mx-auto md:mx-0 transition-all">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-orange-50/50 to-white">
        <div className="flex items-center gap-3">
          <div className="bg-orange-100 p-2 rounded-xl text-orange-600 shadow-sm border border-orange-50">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="font-extrabold tracking-tight text-slate-800">Input Supplier <span className="text-slate-400 font-medium ml-1">Masuk</span></h2>
        </div>
        <span className="text-[10px] uppercase tracking-widest bg-orange-100/50 border border-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-bold">Tersinkronisasi</span>
      </div>
      
      <form onSubmit={handleSubmit} className="p-5 md:p-8 space-y-6 bg-white/40">
        {message && (
          <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-sm ${message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <span className="text-sm font-semibold flex-1 leading-snug">{message.text}</span>
          </div>
        )}

        <div className="max-w-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
          <label className="text-[11px] font-extrabold text-slate-500 mb-1.5 block uppercase tracking-widest">Tanggal Transaksi</label>
          <input 
            type="date" 
            required
            value={tgl}
            onChange={(e) => setTgl(e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm" 
          />
        </div>

        <div className="space-y-5 bg-white p-5 md:p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-xs font-black text-orange-600 uppercase tracking-widest">Data Pembelian (Masuk)</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 mb-1.5 block uppercase tracking-wider">QTY (KG)</label>
              <input type="number" min="0" step="any" value={orderQty} onChange={(e) => setOrderQty(e.target.valueAsNumber || e.target.value)} 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-sm" placeholder="0" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 mb-1.5 block uppercase tracking-wider">Harga Satuan</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                  <span className="text-slate-400 font-medium sm:text-sm">Rp</span>
                </div>
                <input type="number" min="0" value={orderHarga} onChange={(e) => setOrderHarga(e.target.valueAsNumber || e.target.value)} 
                  className="w-full pl-10 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-sm" placeholder="0" />
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-5 rounded-xl flex justify-between items-center shadow-md shadow-orange-200">
            <span className="text-sm font-bold text-orange-50 uppercase tracking-widest">Total Harga</span>
            <span className="text-2xl font-black text-white tracking-tight">Rp {orderTotal.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <label className="text-[11px] font-bold text-slate-600 mb-1.5 block uppercase tracking-wider">Nama Supplier</label>
          <input 
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-sm"
            placeholder="Masukkan nama supplier..."
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 inline-flex items-center justify-center bg-orange-600 text-white px-6 py-4 sm:py-3.5 rounded-xl font-bold text-sm transition-all hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5 mr-2" />
            {isSubmitting ? 'Menyimpan Data...' : 'Simpan Transaksi'}
          </button>
          <button
            type="button"
            onClick={() => {
              setOrderQty(''); setOrderHarga('');
              setKeterangan('');
            }}
            className="w-full sm:w-auto px-8 bg-white border border-slate-200 text-slate-600 py-4 sm:py-3.5 rounded-xl font-bold text-sm transition-all hover:bg-slate-50 hover:text-slate-900 shadow-sm"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
