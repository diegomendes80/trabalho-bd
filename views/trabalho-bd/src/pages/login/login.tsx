import "./login.scss";
import "../../components/UI/searchInput/searchInput.scss";
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Box, TextField, Typography } from "@mui/material";
import { Logo } from "../../components/UI/logo/logo";
import { ActionButton } from "../../components/UI/actionButton/actionButton";
import { useAuth } from "../../context/authContext";

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="div" className="login-root">
      <Box component="form" className="login__card" onSubmit={handleSubmit}>
        <Box component="div" className="login__logo">
          <Logo />
        </Box>

        <Typography variant="body1" className="login__subtitle">
          Entre para acessar o catálogo
        </Typography>

        <TextField
          className="login__input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          fullWidth
        />

        <TextField
          className="login__input"
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          fullWidth
        />

        {error && (
          <Typography variant="body1" className="login__error">
            {error}
          </Typography>
        )}

        <ActionButton
          type="submit"
          variant="contained"
          className="rate-button login__submit"
          disabled={submitting}
        >
          {submitting ? "Entrando..." : "Entrar"}
        </ActionButton>
      </Box>
    </Box>
  );
};