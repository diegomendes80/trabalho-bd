import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

import { useAuth } from "../../context/authContext";
import { AdminQueries } from "./adminQueries";

import {
  getAdminTables,
  getAdminRows,
  createAdminRow,
  updateAdminRow,
  deleteAdminRow,
} from "../../services/admin";

import type {
  AdminTables,
  AdminRow,
  AdminTableDefinition,
  AdminColumn,
} from "../../services/admin";

import "./admin.scss";

type DialogMode = "create" | "edit";

export const Admin = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [view, setView] = useState<"tables" | "queries">("tables");

  const [tables, setTables] = useState<AdminTables>({});
  const [selectedTable, setSelectedTable] = useState("");
  const [rows, setRows] = useState<AdminRow[]>([]);

  const [loadingTables, setLoadingTables] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>("create");
  const [editingRow, setEditingRow] = useState<AdminRow | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingRow, setDeletingRow] = useState<AdminRow | null>(null);

  const selectedDefinition: AdminTableDefinition | undefined =
    tables[selectedTable];

  const loadRows = async () => {
    if (!selectedTable) return;

    try {
      setLoadingRows(true);
      setError("");

      const data = await getAdminRows(selectedTable, appliedSearch);
      setRows(data);
    } catch (err) {
      setRows([]);

      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os registros.",
      );
    } finally {
      setLoadingRows(false);
    }
  };

  useEffect(() => {
    const loadTables = async () => {
      try {
        setLoadingTables(true);
        setError("");

        const data = await getAdminTables();

        setTables(data);

        const firstTable = Object.keys(data)[0];

        if (firstTable) {
          setSelectedTable(firstTable);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as tabelas.",
        );
      } finally {
        setLoadingTables(false);
      }
    };

    loadTables();
  }, []);

  useEffect(() => {
    loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTable, appliedSearch]);

  const handleSearch = () => {
    setAppliedSearch(search.trim());
  };

  const handleSelectTable = (table: string) => {
    setView("tables");
    setSelectedTable(table);
    setSearch("");
    setAppliedSearch("");
    setError("");
    setSuccess("");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Formata o valor de acordo com o tipo da coluna
  const formatValue = (value: unknown, column: AdminColumn) => {
    if (value === null || value === undefined || value === "") {
      return "—";
    }

    if (column.type === "date") {
      const [ano, mes, dia] = String(value).slice(0, 10).split("-");
      return `${dia}/${mes}/${ano}`;
    }

    if (column.type === "numeric") {
      return Number(value).toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
    }

    if (typeof value === "boolean") {
      return value ? "Sim" : "Não";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  };

  const openCreateDialog = () => {
    if (!selectedDefinition) return;

    const initialData: Record<string, string> = {};

    selectedDefinition.columns.forEach((column) => {
      initialData[column.name] = "";
    });

    setDialogMode("create");
    setEditingRow(null);
    setFormData(initialData);
    setError("");
    setDialogOpen(true);
  };

  const openEditDialog = (row: AdminRow) => {
    if (!selectedDefinition) return;

    const initialData: Record<string, string> = {};

    selectedDefinition.columns.forEach((column) => {
      const value = row[column.name];

      if (value === null || value === undefined) {
        initialData[column.name] = "";
      } else if (column.type === "date") {
        initialData[column.name] = String(value).slice(0, 10);
      } else {
        initialData[column.name] = String(value);
      }
    });

    setDialogMode("edit");
    setEditingRow(row);
    setFormData(initialData);
    setError("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;

    setDialogOpen(false);
    setEditingRow(null);
    setFormData({});
  };

  const handleFieldChange = (name: string, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const buildPayload = (): AdminRow => {
    if (!selectedDefinition) return {};

    const payload: AdminRow = {};

    selectedDefinition.columns.forEach((column: AdminColumn) => {
      const value = formData[column.name];

      // Mantém os valores originais da chave primária na edição.
      if (
        dialogMode === "edit" &&
        selectedDefinition.pk.includes(column.name)
      ) {
        payload[column.name] = editingRow?.[column.name];
        return;
      }

      // Campos vazios são enviados como null.
      if (value === "") {
        payload[column.name] = null;
        return;
      }

      if (column.type === "int" || column.type === "numeric") {
        payload[column.name] = Number(value);
        return;
      }

      payload[column.name] = value;
    });

    return payload;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedDefinition) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = buildPayload();

      if (dialogMode === "create") {
        await createAdminRow(selectedTable, payload);
        setSuccess("Registro cadastrado com sucesso.");
      } else {
        await updateAdminRow(selectedTable, payload);
        setSuccess("Registro atualizado com sucesso.");
      }

      setDialogOpen(false);
      setEditingRow(null);

      await loadRows();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o registro.",
      );
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (row: AdminRow) => {
    setDeletingRow(row);
    setDeleteDialogOpen(true);
    setError("");
    setSuccess("");
  };

  const closeDeleteDialog = () => {
    if (saving) return;

    setDeleteDialogOpen(false);
    setDeletingRow(null);
  };

  const handleDelete = async () => {
    if (!selectedDefinition || !deletingRow) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const primaryKey: AdminRow = {};

      selectedDefinition.pk.forEach((key) => {
        primaryKey[key] = deletingRow[key];
      });

      await deleteAdminRow(selectedTable, primaryKey);

      setDeleteDialogOpen(false);
      setDeletingRow(null);
      setSuccess("Registro excluído com sucesso.");

      await loadRows();
    } catch (err) {
      // fecha o diálogo para o alerta de erro (ex.: chave estrangeira) ficar visível
      setDeleteDialogOpen(false);
      setDeletingRow(null);

      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o registro.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingTables) {
    return (
      <Box className="admin-loading">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="admin">
      <Box component="aside" className="admin__sidebar">
        <Box className="admin__brand">
          <Typography className="admin__brand-name">CINEMÁTICA</Typography>

          <Typography className="admin__brand-subtitle">
            Administração
          </Typography>
        </Box>

        <Divider className="admin__divider" />

        <Box className="admin__navigation">
          <Stack direction="row" className="admin__tabs">
            <Button
              onClick={() => setView("tables")}
              className={`admin__tab ${view === "tables" ? "admin__tab--active" : ""}`}
            >
              Tabelas
            </Button>
            <Button
              onClick={() => setView("queries")}
              className={`admin__tab ${view === "queries" ? "admin__tab--active" : ""}`}
            >
              Consultas
            </Button>
          </Stack>

          <Typography className="admin__navigation-title">
            GERENCIAMENTO
          </Typography>

          <Stack className="admin__navigation-list">
            {Object.entries(tables).map(([key, definition]) => (
              <Button
                key={key}
                onClick={() => handleSelectTable(key)}
                className={`admin__navigation-item ${
                  view === "tables" && selectedTable === key
                    ? "admin__navigation-item--active"
                    : ""
                }`}
              >
                {definition.label}
              </Button>
            ))}
          </Stack>
        </Box>

        <Box className="admin__sidebar-footer">
          <Divider className="admin__divider" />

          <Stack className="admin__footer-actions">
            <Button
              startIcon={<ArrowBackOutlinedIcon />}
              onClick={() => navigate("/")}
              className="admin__footer-button"
            >
              Voltar ao catálogo
            </Button>

            <Button
              startIcon={<LogoutOutlinedIcon />}
              onClick={handleLogout}
              className="admin__footer-button"
            >
              Sair
            </Button>
          </Stack>

          <Typography>CINEMÁTICA ADMIN PANEL</Typography>
        </Box>
      </Box>

      <Box component="main" className="admin__main">
        <Stack className="admin__header">
          <Box>
            <Typography className="admin__eyebrow">
              Painel administrativo
            </Typography>

            <Typography className="admin__title">
              {view === "queries" ? "Consultas" : "Gerenciamento de dados"}
            </Typography>

            <Typography className="admin__description">
              {view === "queries"
                ? "Consultas e view da etapa 6 executadas no banco."
                : "Gerencie as informações armazenadas na plataforma."}
            </Typography>
          </Box>

          <Box className="admin__role">
            <Typography>ADMINISTRADOR</Typography>
          </Box>
        </Stack>

        {view === "queries" ? (
          <AdminQueries />
        ) : (
          <>
            <Box className="admin__stats">
              <Card className="admin__stat-card">
                <CardContent>
                  <Typography className="admin__stat-label">
                    Tabelas disponíveis
                  </Typography>

                  <Typography className="admin__stat-value admin__stat-value--primary">
                    {Object.keys(tables).length}
                  </Typography>
                </CardContent>
              </Card>

              <Card className="admin__stat-card">
                <CardContent>
                  <Typography className="admin__stat-label">
                    Registros encontrados
                  </Typography>

                  <Typography className="admin__stat-value">
                    {loadingRows ? "..." : rows.length}
                  </Typography>
                </CardContent>
              </Card>

              <Card className="admin__stat-card">
                <CardContent>
                  <Typography className="admin__stat-label">
                    Tabela selecionada
                  </Typography>

                  <Typography className="admin__stat-selected">
                    {selectedDefinition?.label ?? "—"}
                  </Typography>
                </CardContent>
              </Card>
            </Box>

            <Paper className="admin__content">
              <Box className="admin__content-header">
                <Box>
                  <Typography className="admin__content-title">
                    {selectedDefinition?.label ?? "Registros"}
                  </Typography>

                  <Typography className="admin__content-description">
                    Visualização e gerenciamento dos registros
                  </Typography>
                </Box>

                <Stack className="admin__search">
                  <TextField
                    size="small"
                    placeholder="Pesquisar..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") handleSearch();
                    }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon className="admin__search-icon" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    variant="contained"
                    onClick={handleSearch}
                    className="admin__search-button"
                  >
                    Buscar
                  </Button>

                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openCreateDialog}
                    className="admin__create-button"
                  >
                    Novo registro
                  </Button>
                </Stack>
              </Box>

              <Divider className="admin__divider" />

              {error && (
                <Alert
                  severity="error"
                  className="admin__alert"
                  onClose={() => setError("")}
                >
                  {error}
                </Alert>
              )}

              {success && (
                <Alert
                  severity="success"
                  className="admin__alert"
                  onClose={() => setSuccess("")}
                >
                  {success}
                </Alert>
              )}

              {loadingRows ? (
                <Box className="admin__table-loading">
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer className="admin__table-container">
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        {selectedDefinition?.columns.map((column) => (
                          <TableCell key={column.name}>
                            {column.label}
                          </TableCell>
                        ))}

                        <TableCell align="center">Ações</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {rows.map((row, index) => (
                        <TableRow
                          key={
                            selectedDefinition?.pk
                              .map((key) => String(row[key]))
                              .join("-") ?? index
                          }
                          hover
                        >
                          {selectedDefinition?.columns.map((column) => (
                            <TableCell
                              key={column.name}
                              title={
                                column.textarea
                                  ? String(row[column.name] ?? "")
                                  : undefined
                              }
                            >
                              {formatValue(row[column.name], column)}
                            </TableCell>
                          ))}

                          <TableCell align="center">
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "row",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: 0.5,
                              }}
                            >
                              <Tooltip title="Editar registro">
                                <IconButton
                                  size="small"
                                  onClick={() => openEditDialog(row)}
                                  className="admin__action-button admin__action-button--edit"
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Excluir registro">
                                <IconButton
                                  size="small"
                                  onClick={() => openDeleteDialog(row)}
                                  className="admin__action-button admin__action-button--delete"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}

                      {!error && rows.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={
                              (selectedDefinition?.columns.length || 0) + 1
                            }
                            align="center"
                            className="admin__empty"
                          >
                            Nenhum registro encontrado.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              <Divider className="admin__divider" />

              <Box className="admin__content-footer">
                <Typography>Exibindo {rows.length} registro(s)</Typography>
              </Box>
            </Paper>
          </>
        )}
      </Box>

      {/* FORMULÁRIO DE CADASTRO E EDIÇÃO */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
        className="admin__dialog"
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle className="admin__dialog-title">
            <Box>
              {dialogMode === "create" ? "Novo registro" : "Editar registro"}

              <Typography className="admin__dialog-subtitle">
                {selectedDefinition?.label}
              </Typography>
            </Box>

            <IconButton onClick={closeDialog} disabled={saving}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <Divider className="admin__divider" />

          <DialogContent className="admin__dialog-content">
            <Stack spacing={2}>
              {selectedDefinition?.columns.map((column) => {
                const isPrimaryKey = selectedDefinition.pk.includes(
                  column.name,
                );

                const disabled = dialogMode === "edit" && isPrimaryKey;

                return (
                  <TextField
                    key={column.name}
                    fullWidth
                    size="small"
                    label={column.label}
                    type={
                      column.type === "int" || column.type === "numeric"
                        ? "number"
                        : column.type === "date"
                          ? "date"
                          : "text"
                    }
                    value={formData[column.name] ?? ""}
                    onChange={(event) =>
                      handleFieldChange(column.name, event.target.value)
                    }
                    required={column.required ?? false}
                    disabled={disabled || saving}
                    multiline={column.textarea ?? false}
                    minRows={column.textarea ? 3 : undefined}
                    slotProps={{
                      inputLabel: {
                        shrink: column.type === "date" ? true : undefined,
                      },
                      htmlInput: {
                        step: column.type === "numeric" ? "any" : undefined,
                      },
                    }}
                    helperText={
                      disabled ? "Chave primária não editável" : undefined
                    }
                    className="admin__form-field"
                  />
                );
              })}
            </Stack>
          </DialogContent>

          <Divider className="admin__divider" />

          <DialogActions className="admin__dialog-actions">
            <Button
              onClick={closeDialog}
              disabled={saving}
              className="admin__cancel-button"
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              className="admin__save-button"
            >
              {saving ? (
                <CircularProgress size={20} />
              ) : dialogMode === "create" ? (
                "Cadastrar"
              ) : (
                "Salvar alterações"
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* CONFIRMAÇÃO DE EXCLUSÃO */}
      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        maxWidth="xs"
        fullWidth
        className="admin__dialog"
      >
        <DialogTitle className="admin__dialog-title">
          Confirmar exclusão
          <IconButton onClick={closeDeleteDialog} disabled={saving}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent className="admin__dialog-content">
          <Typography>
            Tem certeza de que deseja excluir este registro da tabela{" "}
            <strong>{selectedDefinition?.label}</strong>?
          </Typography>

          <Typography className="admin__delete-warning">
            Essa operação não poderá ser desfeita.
          </Typography>
        </DialogContent>

        <DialogActions className="admin__dialog-actions">
          <Button
            onClick={closeDeleteDialog}
            disabled={saving}
            className="admin__cancel-button"
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleDelete}
            disabled={saving}
            className="admin__delete-confirm"
          >
            {saving ? <CircularProgress size={20} /> : "Excluir registro"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};