import { useState } from 'react';
import { storage } from '../../services/storage';
import { ImplementationItem } from '../../types';
import { Modal } from '../common/Modal';
import { CheckCircle2, XCircle, FileCheck, ShieldCheck, AlertCircle } from 'lucide-react';

interface EvidenceVerificationModalProps {
  item: ImplementationItem | null;
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export function EvidenceVerificationModal({
  item,
  isOpen,
  onClose,
  onVerified
}: EvidenceVerificationModalProps) {
  const [verificationNotes, setVerificationNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!item) return null;

  const handleVerify = (verified: boolean) => {
    if (!verificationNotes.trim()) {
      setErrorMsg('Verification audit notes are required for institutional accountability.');
      return;
    }
    setErrorMsg('');
    storage.verifyImplementation(item.id, verified, verificationNotes.trim());
    onVerified();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Verify Implementation: ${item.id}`}
      subtitle="Independent verification required before marking item as formally verified."
      maxWidth="xl"
      id="evidence-verification-modal"
    >
      <div className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-950/50 border border-rose-800/60 rounded-lg text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Item Details */}
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div>
            <span className="text-slate-400 font-semibold block uppercase text-[10px]">Action Item</span>
            <span className="text-slate-100 font-bold text-sm block mt-0.5">{item.description}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            <div>
              <span className="text-slate-400 block text-[10px]">Responsible Dept & Role</span>
              <span className="font-semibold text-slate-200">{item.responsibleRole} ({item.responsibleDepartment})</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Required Evidence Type</span>
              <span className="font-semibold text-slate-200">{item.evidenceType}</span>
            </div>
          </div>
        </div>

        {/* Reported Evidence Box */}
        <div className="p-4 bg-amber-950/30 rounded-xl border border-amber-800/50 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-300 uppercase text-[10px] tracking-wider">
              Reported Completion Evidence
            </span>
            <span className="text-[11px] text-amber-300/80">
              Reported by: <strong>{item.reportedBy || 'Staff'}</strong> on {item.reportedDate || 'Recent'}
            </span>
          </div>
          <div className="bg-[#111726] p-3 rounded-lg border border-amber-800/40 text-slate-200 font-medium leading-relaxed">
            {item.evidenceNotes || 'No specific evidence notes provided upon completion report.'}
          </div>
          {item.evidenceUrl && (
            <div className="pt-1">
              <a
                href={item.evidenceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-semibold text-indigo-400 hover:underline"
              >
                Inspect Attached Verification Artifact ({item.evidenceUrl}) →
              </a>
            </div>
          )}
        </div>

        {/* Verifier Notes Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Independent Verification Notes & Audit Rationale <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={3}
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
            placeholder="Document how the evidence was validated (e.g., Reviewed signed vendor DPA dated 15 Jan 2026 and confirmed ISO 27001 certificate in registry)."
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Notice */}
        <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg text-[11px] text-slate-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Signing off will record your name and timestamp in the immutable institutional audit log.
          </span>
        </div>

        {/* Verification Action Buttons */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="reject-evidence-btn"
              onClick={() => handleVerify(false)}
              className="flex items-center gap-1 px-3.5 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 rounded-lg text-xs font-semibold transition-colors"
            >
              <XCircle className="w-4 h-4 text-rose-400" />
              <span>Reject Evidence</span>
            </button>
            <button
              type="button"
              id="confirm-verification-btn"
              onClick={() => handleVerify(true)}
              className="flex items-center gap-1 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve as Verified</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
