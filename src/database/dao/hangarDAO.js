import db from '../database';

export const inserirHangar = ({ localizacao, limite_ocupacao }) => {
  const result = db.runSync(
    'INSERT INTO hangar (localizacao, limite_ocupacao) VALUES (?, ?)',
    [localizacao, limite_ocupacao]
  );
  return result.lastInsertRowId;
};

export const buscarTodos = () => {
  return db.getAllSync('SELECT * FROM hangar ORDER BY localizacao');
};

export const buscarPorId = (id) => {
  return db.getFirstSync('SELECT * FROM hangar WHERE id = ?', [id]);
};

export const buscarComOcupacaoAtual = () => {
  return db.getAllSync(`
    SELECT h.id, h.localizacao, h.limite_ocupacao,
           COUNT(av.identificacao) AS ocupacao_atual,
           (h.limite_ocupacao - COUNT(av.identificacao)) AS vagas_livres
    FROM hangar h
    LEFT JOIN aviao av ON h.id = av.hangar_id
    GROUP BY h.id
    ORDER BY h.localizacao
  `);
};

export const atualizarHangar = ({ id, localizacao, limite_ocupacao }) => {
  db.runSync(
    'UPDATE hangar SET localizacao = ?, limite_ocupacao = ? WHERE id = ?',
    [localizacao, limite_ocupacao, id]
  );
};

export const deletarHangar = (id) => {
  db.runSync('DELETE FROM hangar WHERE id = ?', [id]);
};

export const contarAvioesDoHangar = (id) => {
  const r = db.getFirstSync(
    'SELECT COUNT(*) AS c FROM aviao WHERE hangar_id = ?',
    [id]
  );
  return r ? r.c : 0;
};
