import { ReviewListScreen } from '@/components/reviews/review-list';
import { approveClientReview, listClientReviews, rejectClientReview } from '@/mock/api';

// An institution reviews proofs from its own students only (the server
// enforces this; other institutions' students never appear here).
export default function ClientReviewsScreen() {
  return <ReviewListScreen load={listClientReviews} approve={approveClientReview} reject={rejectClientReview} />;
}
