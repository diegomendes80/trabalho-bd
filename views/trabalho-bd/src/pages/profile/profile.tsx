import "./profile.scss";
import { useEffect, useState } from "react";
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography,
} from "@mui/material";
import { HomeProfile } from "../../components/homeProfile/homeProfile";
import { ProfileStash } from "../../components/profileStash/profileStash";
import { ModalReview } from "../../components/modalReview/modalReview";
import { useAuth } from "../../context/authContext";
import { getMyReviews, deleteReview } from "../../services/movies";
import type { Review } from "../../types/review";
import type { User } from "../../types/user";

export const Profile = () => {
  const { user: auth } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editing, setEditing] = useState<Review | null>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [error, setError] = useState("");

  const load = () => getMyReviews().then(setReviews);

  useEffect(() => {
    load();
  }, []);

  if (!auth) return null;

  const handleEdit = (review: Review) => {
    setEditing(review);
    setOpenEdit(true);
  };

  const confirmDelete = async () => {
    if (deleting?.id == null) return;
    try {
      await deleteReview(deleting.id);
      setDeleting(null);
      setError("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao apagar.");
    }
  };

  const user: User = {
    name: auth.name,
    usercode: auth.email.split("@")[0],
    email: auth.email,
    bioPhrase: "Apaixonado por cinema.",
    registerDate: new Date(),
    birthdate: new Date("2000-01-01"),
    savedMedias: [],
    reviews,
  };

  return (
    <Box component="div" className="profile-root">
      <HomeProfile user={user} />
      <ProfileStash
        userReviews={user.reviews}
        onEdit={handleEdit}
        onDelete={setDeleting}
      />

      {editing && (
        <ModalReview
          openReview={openEdit}
          media={editing.media}
          isEditing
          reviewId={editing.id}
          initialRate={editing.rate}
          initialText={editing.text}
          onClickClose={setOpenEdit}
          onSaved={load}
        />
      )}

      <Dialog open={!!deleting} onClose={() => setDeleting(null)}>
        <DialogTitle>Apagar resenha</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja apagar sua resenha de{" "}
            <strong>{deleting?.media.name}</strong>?
          </Typography>
          {error && <Typography sx={{ color: "#ff6b6b", mt: 1 }}>{error}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancelar</Button>
          <Button color="error" onClick={confirmDelete}>Apagar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};