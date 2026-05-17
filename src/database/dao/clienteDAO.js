import db from '../database';

export const inserirCliente = ({ cpf, nome }) => {
  db.runSync('INSERT INTO cliente (cpf, nome) VALUES (?, ?)', [cpf, nome]);
};

export const buscarTodos = () => {
  return db.getAllSync('SELECT * FROM cliente ORDER BY nome');
};

export const buscarTodosComContagem = () => {
  return db.getAllSync(`
    SELECT c.cpf, c.nome, COUNT(d.id) AS qtd_dependentes
    FROM cliente c
    LEFT JOIN dependente d ON c.cpf = d.cliente_cpf
    GROUP BY c.cpf
    ORDER BY c.nome
  `);
};

export const buscarPorCpf = (cpf) => {
  return db.getFirstSync('SELECT * FROM cliente WHERE cpf = ?', [cpf]);
};

export const buscarPorNome = (termo) => {
  return db.getAllSync(
    'SELECT * FROM cliente WHERE nome LIKE ? OR cpf LIKE ? ORDER BY nome',
    [`%${termo}%`, `%${termo}%`]
  );
};

export const atualizarCliente = ({ cpf, nome }) => {
  db.runSync('UPDATE cliente SET nome = ? WHERE cpf = ?', [nome, cpf]);
};

export const deletarCliente = (cpf) => {
  db.runSync('DELETE FROM cliente WHERE cpf = ?', [cpf]);
};
