import "./reviewCardUser.scss";
import { Box, Typography } from "@mui/material";
import type { Review } from "../../../types/review";
import { MediaRate } from "../mediaRate/mediaRate";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

interface ReviewCardUserProps {
  review: Review;
  onEdit?: (review: Review) => void;
  onDelete?: (review: Review) => void;
}
export const ReviewCardUser = ({
  review,
  onEdit,
  onDelete,
}: ReviewCardUserProps) => {
  return (
    <Box component={"div"} className="review-card-user-root">
      <Box
        component="img"
        src={review.media.srcBannerMobile}
        className="review-card__poster"
      />

      <Box component="div" className="review-card__info-and-text">
        <Box component="div" className="info-media">
          <Typography variant="body1" className="info__media-title">
            {review.media.name}
          </Typography>
          <Box component="span" className="info__user">
            <Typography variant="body1" className="user-p username">
              {review.username}
            </Typography>
            <Typography variant="body1" className="user-p date-review">
              {review.date}
            </Typography>
          </Box>
          <Typography variant="body1" className="text__review">
            {review.text}
          </Typography>

          <Box component="span" className="review-card__rate">
            <MediaRate rate={review.rate} />
          </Box>

          <Box component={"div"} className="review-card-control">
            <EditOutlinedIcon
              className="control__edit-review icon"
              titleAccess="Editar resenha"
              onClick={() => onEdit?.(review)}
            />
            <DeleteOutlinedIcon
              className="control__remove-review icon"
              titleAccess="Apagar resenha"
              onClick={() => onDelete?.(review)}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
