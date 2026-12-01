import { ReviewListScreen } from '@/components/reviews/review-list';
import { approveReview, listPendingReviews, rejectReview } from '@/mock/api';

// An admin reviews proofs from every student.
export default function AdminReviewsScreen() {
  return <ReviewListScreen load={listPendingReviews} approve={approveReview} reject={rejectReview} />;
}
