import "./profile.scss";
import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { HomeProfile } from "../../components/homeProfile/homeProfile";
import { ProfileStash } from "../../components/profileStash/profileStash";
import { useAuth } from "../../context/authContext";
import { getMyReviews } from "../../services/movies";
import type { Review } from "../../types/review";
import type { User } from "../../types/user";

export const Profile = () => {
  const { user: auth } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    getMyReviews().then(setReviews);
  }, []);

  if (!auth) return null;

  const user: User = {
    name: auth.name,
    usercode: auth.email.split("@")[0],
    email: auth.email,
    bioPhrase: "Apaixonado por cinema.",
    registerDate: new Date(),
    birthdate: new Date("2000-01-01"),
    savedMedias: [], // não há tabela de salvos no banco
    reviews,
  };

  return (
    <Box component="div" className="profile-root">
      <HomeProfile user={user} />
      <ProfileStash userReviews={user.reviews} />
    </Box>
  );
};