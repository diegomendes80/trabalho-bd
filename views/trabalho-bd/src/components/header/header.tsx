import "./header.scss";
import Box from "@mui/material/Box";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
// import { SwitchButton } from "../UI/toggleButton/togglebutton.tsx";
import { ActionButton } from "../UI/actionButton/actionButton.tsx";
import { ProfileIcon } from "../UI/profileIcon/profileIcon.tsx";
import { Logo } from "../UI/logo/logo.tsx";
import { SearchInput } from "../UI/searchInput/searchInput.tsx";
import { useNavigate, useLocation } from "react-router-dom";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useAuth } from "../../context/authContext";

interface HeaderProps {
  // onToggleMediaType?: (type: "movies" | "series") => void;
  onClickInputSearch?: (type: boolean) => void;
  searchValue?: string;
  onChangeSearch?: (type: string) => void;
  onClickLog?: (type: boolean) => void;
}

export const Header = ({
  // onToggleMediaType,
  onClickInputSearch,
  searchValue,
  onChangeSearch,
  onClickLog,
}: HeaderProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Box component="header" className="header">
      <Box
        component="div"
        className="header__logo"
        onClick={() => navigate("/")}
      >
        <Logo />
      </Box>

      <Box component="div" className="header__search">
        <SearchInput
          placeholder="Buscar no catálogo..."
          value={searchValue}
          onChange={(e) => onChangeSearch?.(e.target.value)}
          onFocus={() => {
            onClickInputSearch?.(true);
          }}
        />
      </Box>

      <Box component="div" className="header__actions">
        {/* <Box component="div" className="header__theme-switch">
          <SwitchButton />
        </Box> */}

        <Box component="div" className="header__action-review">
          <ActionButton
            onClick={() => onClickLog?.(true)}
            icon={<AddOutlinedIcon />}
          >
            Log Resenha
          </ActionButton>
        </Box>

        <Box component="div" className="header__profile">
          {user?.role === "admin" && (
            <Box
              component="button"
              type="button"
              className="header__icon-btn"
              title="Painel admin"
              onClick={() => navigate("/admin")}
            >
              <AdminPanelSettingsOutlinedIcon fontSize="small" />
            </Box>
          )}

          <ProfileIcon
            name={user?.name ?? ""}
            onClick={() => {
              if (user?.role === "admin") return navigate("/admin");
              if (pathname === "/profile") return navigate("/");
              navigate("/profile");
            }}
          />

          <Box
            component="button"
            type="button"
            className="header__icon-btn"
            title="Sair"
            onClick={handleLogout}
          >
            <LogoutOutlinedIcon fontSize="small" />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
