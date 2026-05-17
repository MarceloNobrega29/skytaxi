import db from '../database';

export const inserirCarteira = ({ numero, data_expedicao, orgao_expedidor, piloto_matricula }) => {
  db.runSync(
    `INSERT INTO carteira (numero, data_expedicao, orgao_expedidor, piloto_matricula)
     VALUES (?, ?, ?, ?)`,
    [numero, data_expedicao, orgao_expedidor, piloto_matricula]
  );
};

export const atualizarCarteira = ({ numero, data_expedicao, orgao_expedidor }) => {
  db.runSync(
    `UPDATE carteira SET data_expedicao = ?, orgao_expedidor = ? WHERE numero = ?`,
    [data_expedicao, orgao_expedidor, numero]
  );
};

export const buscarPorPiloto = (pilotoMatricula) => {
  return db.getFirstSync(
    'SELECT * FROM carteira WHERE piloto_matricula = ?',
    [pilotoMatricula]
  );
};

export const buscarTodas = () => {
  return db.getAllSync(`
    SELECT c.*, f.nome AS piloto_nome
    FROM carteira c
    INNER JOIN funcionario f ON c.piloto_matricula = f.matricula
    ORDER BY f.nome
  `);
};

export const deletarCarteira = (numero) => {
  db.runSync('DELETE FROM carteira WHERE numero = ?', [numero]);
};
