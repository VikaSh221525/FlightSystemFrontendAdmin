import { AlertTriangle, Loader2 } from "lucide-react";

const ConfirmModal = ({ id, title, message, confirmLabel = "Confirm", confirmClass = "btn-error", onConfirm, loading }) => (
  <dialog id={id} className="modal">
    <div className="modal-box max-w-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-warning/10 rounded-lg">
          <AlertTriangle size={20} className="text-warning" />
        </div>
        <h3 className="font-bold text-base">{title}</h3>
      </div>
      <p className="text-sm text-base-content/60 mb-6">{message}</p>
      <div className="flex gap-2 justify-end">
        <form method="dialog">
          <button className="btn btn-ghost btn-sm">Cancel</button>
        </form>
        <button
          className={`btn btn-sm ${confirmClass}`}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : confirmLabel}
        </button>
      </div>
    </div>
    <form method="dialog" className="modal-backdrop">
      <button>close</button>
    </form>
  </dialog>
);

export default ConfirmModal;
