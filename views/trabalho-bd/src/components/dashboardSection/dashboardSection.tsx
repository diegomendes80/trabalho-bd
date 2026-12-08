import "./dashboardSection.scss";
import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import {
  NUM_REVIEWS,
  ACTIVE_MEMBERS,
  AVERAGE_RATING,
} from "../../services/community";
import { DashboardCommunity } from "../dashboardCommunity/dashboardCommunity";
import { DashboardReviews } from "../dashboardReviews/dashboardReviews";
import { getReviews } from "../../services/movies";
import type { Review } from "../../types/review";

interface DashboardSectionProps {
  refreshKey?: number;
}

export const DashboardSection = ({ refreshKey = 0 }: DashboardSectionProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    getReviews().then(setReviews);
  }, [refreshKey]);

  useEffect(() => {
    getReviews().then(setReviews);
  }, []);

  return (
    <Box component="div" className="dashboard-section-root">
      {/* <DashboardCommunity
        num_reviews={NUM_REVIEWS}
        active_members={ACTIVE_MEMBERS}
        average_rating={AVERAGE_RATING}
      /> */}
      <DashboardReviews reviews={reviews} />
    </Box>
  );
};
