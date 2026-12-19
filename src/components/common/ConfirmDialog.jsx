import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel = 'Delete',
  danger = true,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            danger ? 'bg-rose-50 text-rose-600' : 'bg-[#F8C9DC]/50 text-[#FF3193]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#444444] leading-relaxed">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2.5 mt-6">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-xs font-medium border border-[#E5E2DC] text-[#090909] hover:bg-[#F4F2EE] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer ${
            danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#FF3193] hover:bg-[#e0247f]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
