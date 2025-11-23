const express = require('express');
const oracledb = require('oracledb');

const app = express();
app.use(express.json());

// Configuração do Oracle
const dbConfig = {
  user: 'rm561089',
  password: 'fiap25',
  connectString: 'oracle.fiap.com.br:1521/orcl'
};

// Criar pool de conexões
async function connectToOracle() {
  try {
    await oracledb.createPool(dbConfig);
    console.log('Conectado ao banco de dados Oracle');
  } catch (err) {
    console.error('Erro ao conectar ao banco de dados Oracle:', err);
  }
}

connectToOracle();

// --- POST: Inserir usuário ---
app.post('/usuarios', async (req, res) => {
  const { nome, email, idade } = req.body;
  const query = 'INSERT INTO usuario_work (nome, email, idade) VALUES (:nome, :email, :idade)';
  let connection;

  try {
    connection = await oracledb.getPool().getConnection();
    const result = await connection.execute(query, { nome, email, idade }, { autoCommit: true });
    res.status(200).json({ rowid: result.lastRowid, nome, email, idade });
  } catch (err) {
    res.status(500).send('Erro ao inserir usuário: ' + err);
  } finally {
    if (connection) await connection.close();
  }
});

// --- GET: Listar usuários ---
app.get('/usuarios', async (req, res) => {
  const query = 'SELECT rowid, nome, email, idade FROM usuario_work';
  let connection;

  try {
    connection = await oracledb.getPool().getConnection();
    const result = await connection.execute(query);
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).send('Erro ao listar usuários: ' + err);
  } finally {
    if (connection) await connection.close();
  }
});

// --- PUT: Atualizar usuário pelo ROWID ---
app.put('/usuarios/:rowid', async (req, res) => {
  const { nome, email, idade } = req.body;
  const { rowid } = req.params;
  const query = 'UPDATE usuario_work SET nome = :nome, email = :email, idade = :idade WHERE rowid = :rowid';
  let connection;

  try {
    connection = await oracledb.getPool().getConnection();
    await connection.execute(query, { nome, email, idade, rowid }, { autoCommit: true });
    res.status(200).send('Usuário atualizado com sucesso');
  } catch (err) {
    res.status(500).send('Erro ao atualizar usuário: ' + err);
  } finally {
    if (connection) await connection.close();
  }
});

// --- DELETE: Excluir usuário pelo ROWID ---
app.delete('/usuarios/:rowid', async (req, res) => {
  const { rowid } = req.params;
  const query = 'DELETE FROM usuario_work WHERE rowid = :rowid';
  let connection;

  try {
    connection = await oracledb.getPool().getConnection();
    await connection.execute(query, { rowid }, { autoCommit: true });
    res.status(200).send('Usuário excluído com sucesso');
  } catch (err) {
    res.status(500).send('Erro ao excluir usuário: ' + err);
  } finally {
    if (connection) await connection.close();
  }
});

// Iniciar servidor
app.listen(3001, () => {
  console.log('Servidor rodando na porta 3001');
});
