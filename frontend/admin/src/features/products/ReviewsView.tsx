import React, { useState } from 'react';
import { Star, MessageSquare, CheckCircle, XCircle, AlertOctagon, Trash2 } from 'lucide-react';
import { Review } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { Badge } from '@admin/components/Badge';
import { useNotifications } from '@client/hooks/NotificationContext';

interface ReviewsViewProps {
  reviews: Review[];
  onUpdateReviewStatus: (id: string, status: 'Approved' | 'Pending' | 'Rejected' | 'Spam', reply?: string) => void;
  onDeleteReview: (id: string) => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  reviews,
  onUpdateReviewStatus,
  onDeleteReview
}) => {
  const { addToast } = useNotifications();
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);

  const handleOpenReply = (rev: Review) => {
    setSelectedReview(rev);
    setReplyText(rev.adminReply || 'Thank you for choosing Fresh Catch! We guarantee same-day fresh harbour catch dispatch.');
    setIsReplyModalOpen(true);
  };

  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedReview) {
      onUpdateReviewStatus(selectedReview.id, 'Approved', replyText);
      addToast(`Replied & Approved review for ${selectedReview.productName}`, 'success');
      setIsReplyModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Product Reviews & Customer Ratings Moderation
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Approve customer feedback, flag automated spam, and respond as Fresh Catch Quality Assurance team.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.map(rev => (
          <div key={rev.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <span className="font-bold text-sm text-slate-900 dark:text-white">{rev.productName}</span>
                <p className="text-xs text-slate-400">By {rev.customerName} on {rev.date}</p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                  ))}
                </div>
                <Badge label={rev.status} variant={rev.status === 'Approved' ? 'active' : rev.status === 'Spam' ? 'blocked' : 'pending'} />
              </div>
            </div>

            <div className="py-3">
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">{rev.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{rev.comment}</p>

              {rev.adminReply && (
                <div className="mt-3 bg-red-50/60 dark:bg-red-950/30 border-l-2 border-[#E7180B] p-3 rounded-r-xl text-xs">
                  <span className="font-bold text-[#E7180B] dark:text-red-300 block">Fresh Catch Support Reply:</span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">{rev.adminReply}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => onUpdateReviewStatus(rev.id, 'Approved')}
                className="px-3 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs hover:bg-emerald-200"
              >
                Approve
              </button>
              <button
                onClick={() => handleOpenReply(rev)}
                className="px-3 py-1 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 font-bold text-xs hover:bg-cyan-200"
              >
                Reply
              </button>
              <button
                onClick={() => onUpdateReviewStatus(rev.id, 'Spam')}
                className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-200"
              >
                Flag Spam
              </button>
              <button
                onClick={() => {
                  onDeleteReview(rev.id);
                  addToast(`Deleted review`, 'warning');
                }}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isReplyModalOpen}
        onClose={() => setIsReplyModalOpen(false)}
        title={`Reply to Customer Review: ${selectedReview?.customerName}`}
      >
        <form onSubmit={handleSaveReply} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Official Response Message *</label>
            <textarea
              rows={4}
              required
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsReplyModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-[#E7180B] hover:bg-[#C51105] text-white shadow-md"
            >
              Publish Response
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
