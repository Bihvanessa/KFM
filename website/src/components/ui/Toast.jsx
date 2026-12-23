import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useApp } from '@/app/AppContext';

const ICONS = {
  success: { Icon: CheckCircle2, cls: 'text-[#7EE2B8]' },
  info: { Icon: Info, cls: 'text-sky-300' },
  warning: { Icon: AlertTriangle, cls: 'text-[#F2C46D]' },
  error: { Icon: XCircle, cls: 'text-kfm-rose' },
};

export const Toast = () => {
  const { toast } = useApp();
  if (!toast) return null;
  const { Icon, cls } = ICONS[toast.type] || ICONS.success;

  return (
    <div className="fixed bottom-24 left-1/2 z-[80] w-[min(420px,calc(100vw-24px))] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0" role="status" aria-live="polite">
      <div key={toast.message} className="dash-toast flex items-center gap-3 rounded-2xl bg-kfm-navy-ink px-4 py-3.5 text-white shadow-[0_20px_50px_-20px_rgba(7,29,51,.7)]">
        <Icon className={`h-5 w-5 shrink-0 ${cls}`} />
        <p className="text-sm font-medium">{toast.message}</p>
      </div>
    </div>
  );
};
