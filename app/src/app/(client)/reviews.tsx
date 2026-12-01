import { ReviewListScreen } from '@/components/reviews/review-list';
import { approveClientReview, listClientReviews, rejectClientReview } from '@/mock/api';

// An institution reviews finished courses of its own students only (the server
// enforces this; other institutions' students never appear here).
export default function ClientReviewsScreen() {
  return (
    <ReviewListScreen
      load={listClientReviews}
      progressHref={(studentId) => ({ pathname: '/(client)/students/[id]', params: { id: studentId } })}
      approve={approveClientReview}
      reject={rejectClientReview}
    />
  );
}
