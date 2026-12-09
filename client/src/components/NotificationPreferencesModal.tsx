import React, { useState, useEffect } from 'react';
import { Modal } from './Modal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useSocket } from '../context/SocketContext.tsx';
import { operationsApi } from '../services/operationsApi.ts';

interface NotificationPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationPreferencesModal: React.FC<NotificationPreferencesModalProps> = ({ isOpen, onClose }) => {
  const { token } = useAuth();
  const { showToast } = useSocket();
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    appointmentReminders: true,
    medicationAlerts: true,
    emergencyBroadcasts: true
  });

  useEffect(() => {
    if (!isOpen || !token) return;
    operationsApi
      .getNotificationPrefs(token)
      .then((res) => {
        if (res.success && res.preferences) {
          setPrefs({
            emailAlerts: res.preferences.emailAlerts,
            appointmentReminders: res.preferences.appointmentReminders,
            medicationAlerts: res.preferences.medicationAlerts,
            emergencyBroadcasts: res.preferences.emergencyBroadcasts
          });
        }
      })
      .catch(console.error);
  }, [isOpen, token]);

  const handleSave = async () => {
    try {
      await operationsApi.updateNotificationPrefs(prefs, token);
      showToast('Preferences Saved', 'Notification delivery preferences updated.', 'success');
      onClose();
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  const rows: Array<{ key: keyof typeof prefs; label: string }> = [
    { key: 'emailAlerts', label: 'Email summaries & diagnostic reports' },
    { key: 'appointmentReminders', label: 'Appointment confirmations & schedule alerts' },
    { key: 'medicationAlerts', label: 'Pharmacy prescription & refill alerts' },
    { key: 'emergencyBroadcasts', label: 'Hospital critical trauma broadcasts' }
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Notification Preferences">
      <div className="space-y-3 text-xs">
        {rows.map((row) => (
          <label key={row.key} className="flex items-center justify-between p-3 rounded-xl bg-[#f8fbfb] border border-[#e4f3f0] cursor-pointer">
            <span className="font-medium text-[#132e2b]">{row.label}</span>
            <input
              type="checkbox"
              checked={prefs[row.key]}
              onChange={(e) => setPrefs((prev) => ({ ...prev, [row.key]: e.target.checked }))}
              className="w-4 h-4 accent-[#0c756e]"
            />
          </label>
        ))}

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-3 py-1.5 text-slate-500">Cancel</button>
          <button onClick={handleSave} className="px-4 py-1.5 bg-[#0c756e] text-white rounded-lg font-semibold">Save Preferences</button>
        </div>
      </div>
    </Modal>
  );
};
