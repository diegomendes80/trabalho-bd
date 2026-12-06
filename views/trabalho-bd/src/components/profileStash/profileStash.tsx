import "./profileStash.scss";
import { Box } from "@mui/material";
// import { SavedList } from '../savedList/savedList';
import { UserReviews } from "../userReviews/userReviews";
// import type { Media } from '../../types/media';
import type { Review } from "../../types/review";

interface ProfileStashProps {
  // savedMedias: Media[];
  userReviews: Review[];
  onEdit?: (review: Review) => void;
  onDelete?: (review: Review) => void;
}

export const ProfileStash = ({ userReviews, onEdit, onDelete }: ProfileStashProps) => {
  return (
    <Box component={"div"} className="profile-stash-root">
      {/* <SavedList savedMedias={savedMedias}/> */}
      <UserReviews userReviews={userReviews} onDelete={onDelete} onEdit={onEdit}/>
    </Box>
  );
};
