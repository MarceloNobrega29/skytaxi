import db from '../database';

export const inserirServico = ({ codigo, nome }) => {
  db.runSync('INSERT INTO servico (codigo, nome) VALUES (?, ?)', [codigo, nome]);
};

export const buscarTodos = () => {
  return db.getAllSync('SELECT * FROM servico ORDER BY nome');
};

export const buscarPorCodigo = (codigo) => {
  return db.getFirstSync('SELECT * FROM servico WHERE codigo = ?', [codigo]);
};

// Ranking de serviços por uso (Q3 obrigatória)
export const buscarMaisSolicitados = () => {
  return db.getAllSync(`
    SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos
    FROM servico s
    LEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo
    GROUP BY s.codigo
    ORDER BY total_usos DESC, s.nome
  `);
};

export const atualizarServico = ({ codigo, nome }) => {
  db.runSync('UPDATE servico SET nome = ? WHERE codigo = ?', [nome, codigo]);
};

export const deletarServico = (codigo) => {
  db.runSync('DELETE FROM servico WHERE codigo = ?', [codigo]);
};
