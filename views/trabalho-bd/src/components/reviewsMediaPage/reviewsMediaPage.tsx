import "./reviewsMediaPage.scss";
import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import ModeCommentOutlinedIcon from "@mui/icons-material/ModeCommentOutlined";
import type { Review } from "../../types/review";
import { ReviewCard } from "../UI/reviewCard/reviewCard";
import { getMovieReviews } from "../../services/movies";

interface ReviewsMediaPageProps {
  mediaId?: number;
  refreshKey?: number;
}

export const ReviewsMediaPage = ({
  mediaId,
  refreshKey,
}: ReviewsMediaPageProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (mediaId == null) return;
    getMovieReviews(mediaId).then(setReviews);
  }, [mediaId, refreshKey]);
  
  useEffect(() => {
    if (mediaId == null) {
      setLoading(false);
      return;
    }

    setLoading(true);

    getMovieReviews(mediaId)
      .then(setReviews)
      .finally(() => setLoading(false));
  }, [mediaId]);

  return (
    <Box component="div" className="reviews-media-page-root">
      <Typography variant="h3" className="reviews-media-page__title">
        <ModeCommentOutlinedIcon className="reviews__icon" />
        Resenhas da comunidade
      </Typography>

      <Box component="div" className="reviews-media-page__reviews">
        {loading ? (
          <Typography className="reviews-media-page__empty">
            Carregando resenhas...
          </Typography>
        ) : reviews.length > 0 ? (
          reviews.map((review, index) => (
            <ReviewCard key={index} review={review} />
          ))
        ) : (
          <Box className="reviews-media-page__empty">
            <ModeCommentOutlinedIcon className="reviews-media-page__empty-icon" />

            <Typography className="reviews-media-page__empty-title">
              Nenhuma resenha cadastrada
            </Typography>

            <Typography className="reviews-media-page__empty-description">
              Este filme ainda não possui resenhas da comunidade. Seja o
              primeiro a compartilhar sua opinião!
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};
