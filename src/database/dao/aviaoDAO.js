import db from '../database';

export const inserirAviao = ({ identificacao, modelo, cap_minima, cap_maxima, hangar_id }) => {
  db.runSync(
    `INSERT INTO aviao (identificacao, modelo, cap_minima, cap_maxima, hangar_id)
     VALUES (?, ?, ?, ?, ?)`,
    [identificacao, modelo, cap_minima, cap_maxima, hangar_id]
  );
};

export const buscarTodos = () => {
  return db.getAllSync(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a
    LEFT JOIN hangar h ON a.hangar_id = h.id
    ORDER BY a.identificacao
  `);
};

export const buscarPorIdentificacao = (identificacao) => {
  return db.getFirstSync(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a
    LEFT JOIN hangar h ON a.hangar_id = h.id
    WHERE a.identificacao = ?
  `, [identificacao]);
};

export const buscarPorHangar = (hangarId) => {
  return db.getAllSync(
    'SELECT * FROM aviao WHERE hangar_id = ? ORDER BY identificacao',
    [hangarId]
  );
};

// Aviões disponíveis na data/hora (não cancelados na mesma janela)
export const buscarDisponiveis = (data, hora) => {
  return db.getAllSync(`
    SELECT * FROM aviao
    WHERE identificacao NOT IN (
      SELECT aviao_id FROM alocacao
      WHERE data_partida = ?
        AND hora_partida = ?
        AND status != 'cancelado'
    )
    ORDER BY identificacao
  `, [data, hora]);
};

export const atualizarAviao = ({ identificacao, modelo, cap_minima, cap_maxima, hangar_id }) => {
  db.runSync(
    `UPDATE aviao
     SET modelo = ?, cap_minima = ?, cap_maxima = ?, hangar_id = ?
     WHERE identificacao = ?`,
    [modelo, cap_minima, cap_maxima, hangar_id, identificacao]
  );
};

export const deletarAviao = (identificacao) => {
  db.runSync('DELETE FROM aviao WHERE identificacao = ?', [identificacao]);
};
