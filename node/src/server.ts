import { app } from "./app";
import { env } from "./config/env";
import { testarConexao } from "./db";

app.listen(env.port, async () => {
  console.log(`API rodando em http://localhost:${env.port}`);
  try {
    await testarConexao();
  } catch (error) {
    console.error("Falha ao conectar no banco:", error);
  }
});