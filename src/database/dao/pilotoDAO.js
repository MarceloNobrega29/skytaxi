import db from '../database';

export const inserirPiloto = ({ matricula, horas_voo, formacao, coordenador_matricula }) => {
  db.runSync(
    `INSERT INTO piloto (matricula, horas_voo, formacao, coordenador_matricula)
     VALUES (?, ?, ?, ?)`,
    [matricula, horas_voo || 0, formacao, coordenador_matricula || null]
  );
};

export const atualizarPiloto = ({ matricula, horas_voo, formacao, coordenador_matricula }) => {
  db.runSync(
    `UPDATE piloto
     SET horas_voo = ?, formacao = ?, coordenador_matricula = ?
     WHERE matricula = ?`,
    [horas_voo || 0, formacao, coordenador_matricula || null, matricula]
  );
};

export const buscarPorMatricula = (matricula) => {
  return db.getFirstSync(`
    SELECT f.*, p.horas_voo, p.formacao, p.coordenador_matricula,
           coord.nome AS coordenador_nome
    FROM piloto p
    INNER JOIN funcionario f ON p.matricula = f.matricula
    LEFT JOIN funcionario coord ON p.coordenador_matricula = coord.matricula
    WHERE p.matricula = ?
  `, [matricula]);
};

export const buscarTodosComCoordenador = () => {
  return db.getAllSync(`
    SELECT f.matricula, f.nome AS piloto,
           COALESCE(fc.nome, 'Sem coordenador') AS coordenador,
           p.horas_voo, p.formacao
    FROM piloto p
    INNER JOIN funcionario f ON p.matricula = f.matricula
    LEFT JOIN piloto coord ON p.coordenador_matricula = coord.matricula
    LEFT JOIN funcionario fc ON coord.matricula = fc.matricula
    ORDER BY f.nome
  `);
};
