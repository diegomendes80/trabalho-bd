import { useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Typography,
} from "@mui/material";
import { getAdminQueries, runAdminQuery } from "../../services/admin";
import type { AdminQueryInfo, AdminRow } from "../../services/admin";

const formatCell = (key: string, value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (/(^|_)(data|nascimento)$/.test(key) && typeof value === "string") {
    const [a, m, d] = value.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
  }
  return String(value);
};

const formatHeader = (key: string) => key.replace(/_/g, " ");

export const AdminQueries = () => {
  const [list, setList] = useState<AdminQueryInfo[]>([]);
  const [selected, setSelected] = useState("");
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminQueries()
      .then((data) => {
        setList(data);
        if (data[0]) setSelected(data[0].id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Erro ao carregar consultas"));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    setError("");
    runAdminQuery(selected)
      .then(setRows)
      .catch((e) => {
        setRows([]);
        setError(e instanceof Error ? e.message : "Erro ao executar a consulta");
      })
      .finally(() => setLoading(false));
  }, [selected]);

  const current = list.find((q) => q.id === selected);
  const columns = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <Stack className="admin__queries">
      <Stack className="admin__queries-list">
        {list.map((q) => (
          <Button
            key={q.id}
            onClick={() => setSelected(q.id)}
            className={`admin__query-item ${selected === q.id ? "admin__query-item--active" : ""}`}
          >
            {q.title}
          </Button>
        ))}
      </Stack>

      <Paper className="admin__content admin__queries-result">
        <Box className="admin__content-header">
          <Box>
            <Typography className="admin__content-title">{current?.title ?? "Consultas"}</Typography>
            <Typography className="admin__content-description">{current?.description}</Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" className="admin__alert">{error}</Alert>}

        {loading ? (
          <Box className="admin__table-loading"><CircularProgress /></Box>
        ) : (
          <TableContainer className="admin__table-container">
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {columns.map((c) => <TableCell key={c}>{formatHeader(c)}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={i} hover>
                    {columns.map((c) => <TableCell key={c}>{formatCell(c, row[c])}</TableCell>)}
                  </TableRow>
                ))}
                {!error && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={Math.max(columns.length, 1)} align="center" className="admin__empty">
                      A consulta não retornou linhas.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Box className="admin__content-footer">
          <Typography>{rows.length} linha(s) retornada(s)</Typography>
        </Box>
      </Paper>
    </Stack>
  );
};