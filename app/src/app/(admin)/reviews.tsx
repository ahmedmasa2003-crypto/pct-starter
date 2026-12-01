import { ReviewListScreen } from '@/components/reviews/review-list';
import { approveReview, listPendingReviews, rejectReview } from '@/mock/api';

// An admin reviews finished courses from every student.
export default function AdminReviewsScreen() {
  return (
    <ReviewListScreen
      load={listPendingReviews}
      progressHref={(studentId) => ({ pathname: '/(admin)/users/[id]', params: { id: studentId } })}
      approve={approveReview}
      reject={rejectReview}
    />
  );
}
