import "./profileIcon.scss";
import Avatar from "@mui/material/Avatar";
import { useNavigate } from "react-router-dom";

interface ProfileIconProps {
  name: string;
  onClick?: () => void;
}

export const ProfileIcon = ({ name, onClick }: ProfileIconProps) => {
  const navigate = useNavigate();

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <Avatar
      alt={name}
      className="profile-icon"
      onClick={onClick ?? (() => navigate("/profile"))}
    >
      {initials}
    </Avatar>
  );
};