import "./userReviews.scss";
import { Box, Typography } from "@mui/material";
import type { Review } from "../../types/review";
import { ReviewCardUser } from "../UI/reviewCardUser/reviewCardUser";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";

interface UserReviewsProps {
  userReviews: Review[];
  onEdit?: (review: Review) => void;
  onDelete?: (review: Review) => void;
}

export const UserReviews = ({ userReviews, onEdit, onDelete }: UserReviewsProps) => {
  return (
    <Box component={"div"} className="user-reviews-root">
      <Typography variant="h3" className="user-reviews__title">
        <RateReviewOutlinedIcon className="user-reviews__icon" />
        Minhas Resenhas
        <span className="user-reviews__count">{userReviews.length}</span>
      </Typography>

      <Box component="div" className="user-reviews__reviews">
        {userReviews.length === 0 && (
          <Typography variant="body1" className="user-reviews__empty">
            Você ainda não escreveu nenhuma resenha.
          </Typography>
        )}
        {userReviews.map((r, i) => (
          <ReviewCardUser key={r.id ?? i} review={r} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </Box>
    </Box>
  );
};
