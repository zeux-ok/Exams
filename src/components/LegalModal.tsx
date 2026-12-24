import { useEffect } from 'react';
import { Mail, ShieldCheck, X } from 'lucide-react';

export type LegalModalType = 'about' | 'privacy' | 'contact' | null;

interface LegalModalProps {
  modalType: LegalModalType;
  onClose: () => void;
}

export default function LegalModal({ modalType, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!modalType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalType, onClose]);

  if (!modalType) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2
            id="legal-modal-title"
            className="text-base font-bold text-slate-900"
          >
            {modalType === 'about'
              ? 'About ExamAge2027Kit'
              : modalType === 'privacy'
                ? 'Privacy Policy'
                : 'Contact Us'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-slate-600">
          {modalType === 'about' && (
            <>
              <p>
                <strong className="text-slate-900">ExamAge2027Kit</strong> is a free, mobile-first utility suite built for Indian government examination aspirants preparing for 2027 recruitment cycles across UPSC, SSC, IBPS, SBI, Railways (RRB), CAPFs/CRPF, Defence (NDA/CDS), and State PSC commissions.
              </p>
              <p>
                Every date calculation uses exact UTC Gregorian calendar arithmetic to handle leap years properly and avoid timezone off-by-one discrepancies. Always cross-check final age limits, relaxation clauses, and crucial dates against the official 2027 notification PDF issued by the respective commission.
              </p>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Disclaimer: ExamAge2027Kit is an independent educational utility and is not affiliated with UPSC, SSC, IBPS, SBI, RRB, WBPSC, or any government body.
              </p>
            </>
          )}

          {modalType === 'privacy' && (
            <>
              <div className="flex items-start gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-950">
                <ShieldCheck
                  className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm font-medium">
                  100% Local Browser Calculation — Zero Date of Birth (DOB), category, qualification, or typing test data is ever stored, logged, or uploaded to any server.
                </p>
              </div>
              <p>
                All eligibility checks, reverse DOB window formulas, multi-exam matching, and typing test WPM/KDPH metrics execute strictly inside your device&apos;s browser memory. Refreshing or closing the tab clears your entered values immediately.
              </p>
              <p>
                We do not require account sign-ups, phone numbers, or email addresses to use any tool in this suite. External partner links (ExamPhotoKit and CampusToolKit) operate under their own privacy notices.
              </p>
            </>
          )}

          {modalType === 'contact' && (
            <>
              <p>
                Spotted an updated 2027 official notification cut-off date, a typo in an exam bracket, or want to suggest another state PSC exam for the matcher? Reach out to our team directly.
              </p>
              <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <Mail className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500">Support &amp; Corrections</p>
                  <a
                    href="mailto:support@examage2027kit.in"
                    className="text-sm font-semibold text-slate-900 hover:text-emerald-800 transition-colors"
                  >
                    support@examage2027kit.in
                  </a>
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Please include the official commission name and notification reference when reporting revised 2027 age limits.
              </p>
            </>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
