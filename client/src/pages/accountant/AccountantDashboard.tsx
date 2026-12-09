import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useSocket } from '../../context/SocketContext.tsx';
import { operationsApi } from '../../services/operationsApi.ts';
import { StatCard } from '../../components/ui/StatCard.tsx';
import { StatusBadge } from '../../components/ui/StatusBadge.tsx';
import { DataTable, TableColumn } from '../../components/ui/DataTable.tsx';
import { formatCurrencyInr, formatClinicalDate } from '../../utils/formatters.ts';
import { Receipt, CreditCard, ShieldCheck, Plus } from 'lucide-react';
import { Modal } from '../../components/Modal.tsx';

export const AccountantDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast } = useSocket();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [description, setDescription] = useState('Specialist Consultation & Diagnostics');
  const [unitPrice, setUnitPrice] = useState('1200');

  const fetchBillingData = async () => {
    if (!token) return;
    try {
      const [invRes, insRes] = await Promise.all([
        operationsApi.getInvoices(token),
        operationsApi.getInsurancePolicies(token)
      ]);
      if (invRes.success) setInvoices(invRes.invoices || []);
      if (insRes.success) setPolicies(insRes.policies || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, [token]);

  const handleRecordPayment = async (invoice: any) => {
    try {
      const payAmount = invoice.balance > 0 ? invoice.balance : invoice.amount;
      await operationsApi.payInvoice(invoice.id, { amount: payAmount, paymentMethod: 'UPI' }, token);
      showToast('Payment Recorded', `Settled ${formatCurrencyInr(payAmount)} for ${invoice.invoiceCode}.`, 'success');
      fetchBillingData();
    } catch (err: any) {
      showToast('Payment Error', err.message, 'alert');
    }
  };

  const handleCreateInvoice = async () => {
    if (!patientId.trim()) return;
    try {
      await operationsApi.createInvoice(
        { patientId: patientId.trim(), items: [{ description, quantity: 1, unitPrice: Number(unitPrice) || 500 }] },
        token
      );
      showToast('Invoice Issued', 'New patient invoice generated.', 'success');
      setIsCreateOpen(false);
      fetchBillingData();
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  const totalBilled = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);
  const totalCollected = invoices.reduce((acc, inv) => acc + (inv.paidAmount || 0), 0);

  const columns: TableColumn<any>[] = [
    { key: 'code', header: 'Invoice #', sortable: true, sortValue: (r) => r.invoiceCode, render: (r) => <span className="font-bold text-[#0c756e]">{r.invoiceCode}</span> },
    { key: 'patient', header: 'Patient', sortable: true, sortValue: (r) => r.patientName, render: (r) => r.patientName },
    { key: 'amount', header: 'Billed', sortable: true, sortValue: (r) => r.amount, render: (r) => formatCurrencyInr(r.amount) },
    { key: 'balance', header: 'Balance Due', render: (r) => formatCurrencyInr(r.balance) },
    { key: 'due', header: 'Due Date', render: (r) => formatClinicalDate(r.dueDate) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Settlement',
      render: (r) =>
        r.status !== 'PAID' ? (
          <button
            onClick={() => handleRecordPayment(r)}
            className="px-2.5 py-1 bg-[#0c756e] hover:bg-[#095e58] text-white rounded text-[11px] font-semibold cursor-pointer"
          >
            Mark Paid
          </button>
        ) : (
          <span className="text-[11px] text-emerald-700 font-semibold">Settled</span>
        )
    }
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-[#d6ebe7]">
        <div>
          <h1 className="text-xl font-bold text-[#132e2b]">{user?.name}</h1>
          <p className="text-xs text-[#4d7872]">Hospital Financial Comptroller · Invoicing & Insurance Claims</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Invoice</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Invoiced" value={formatCurrencyInr(totalBilled)} icon={<Receipt className="w-4 h-4" />} />
        <StatCard label="Collected Revenue" value={formatCurrencyInr(totalCollected)} icon={<CreditCard className="w-4 h-4" />} accent="emerald" />
        <StatCard label="Active Insurance Policies" value={policies.length} icon={<ShieldCheck className="w-4 h-4" />} accent="blue" />
      </div>

      <DataTable data={invoices} columns={columns} keyExtractor={(r) => r.id} emptyMessage="No hospital invoices recorded yet." />

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Patient Invoice">
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-[#234c47]">Patient ID</label>
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="Paste Patient ID" className="w-full p-2 border rounded-lg mt-1" />
          </div>
          <div>
            <label className="font-semibold text-[#234c47]">Line Item Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded-lg mt-1" />
          </div>
          <div>
            <label className="font-semibold text-[#234c47]">Amount (INR)</label>
            <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="w-full p-2 border rounded-lg mt-1" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setIsCreateOpen(false)} className="px-3 py-1.5 text-slate-500">Cancel</button>
            <button onClick={handleCreateInvoice} className="px-4 py-1.5 bg-[#0c756e] text-white rounded-lg font-semibold">Generate Invoice</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
