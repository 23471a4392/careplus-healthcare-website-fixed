import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useSocket } from '../../context/SocketContext.tsx';
import { StatusBadge } from '../../components/ui/StatusBadge.tsx';
import { formatCurrencyInr } from '../../utils/formatters.ts';

export const PharmacyDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast, realtimeVersion } = useSocket();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);

  const fetchPharmacyData = async () => {
    if (!token) return;
    try {
      const [resRx, resInv] = await Promise.all([
        fetch('/api/clinical/prescriptions', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
        fetch('/api/pharmacy/inventory', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
      ]);
      if (resRx.success) setPrescriptions(resRx.prescriptions);
      if (resInv.success) setInventory(resInv.inventory);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPharmacyData();
  }, [token, realtimeVersion]);

  const handleDispense = async (rxId: string, patientName: string) => {
    try {
      const res = await fetch(`/api/pharmacy/prescriptions/${rxId}/dispense`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast('Dispensed', `Medicines dispensed to ${patientName}.`, 'success');
        fetchPharmacyData();
      }
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  const handleRestock = async (itemId: string, medicineName: string) => {
    try {
      const res = await fetch(`/api/inventory/${itemId}/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ quantity: 25 })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Stock Replenished', `Added +25 units of ${medicineName}.`, 'success');
        fetchPharmacyData();
      }
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="pb-4 border-b border-[#d6ebe7] dark:border-slate-800">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{user?.name}</h1>
        <p className="text-xs text-slate-500">Hospital Pharmacy Dispensary & Inventory</p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-[#d6ebe7] dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
          Prescriptions Queue ({prescriptions.length})
        </h3>

        {prescriptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">No prescriptions in queue.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="py-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-slate-900 dark:text-white">
                      {rx.medications.map((m: any) => `${m.name} (${m.dosage})`).join(', ')}
                    </span>
                    <StatusBadge status={rx.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Patient: {rx.patientName} · Doctor: {rx.doctorName}</p>
                </div>

                {rx.status !== 'DISPENSED' && (
                  <button
                    onClick={() => handleDispense(rx.id, rx.patientName)}
                    className="px-3 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Dispense
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-[#d6ebe7] dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
          Inventory Stock Levels ({inventory.length})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {inventory.map((item) => {
            const isLow = item.stock <= item.minThreshold;
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-lg border space-y-2 ${
                  isLow ? 'bg-rose-50/50 border-rose-200' : 'bg-[#f8fbfb] dark:bg-slate-800/50 border-[#eef6f5] dark:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">{item.category}</span>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">{item.medicineName}</div>
                  </div>
                  {isLow && <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">LOW STOCK</span>}
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-500">Unit: {formatCurrencyInr(item.unitPrice)}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{item.stock} units</span>
                </div>
                <button
                  onClick={() => handleRestock(item.id, item.medicineName)}
                  className="w-full py-1.5 bg-[#e6f5f2] hover:bg-[#d6ebe7] text-[#0c756e] font-semibold rounded-lg text-[11px] cursor-pointer"
                >
                  +25 Restock
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
