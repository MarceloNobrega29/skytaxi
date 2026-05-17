import db from '../database';

// idiomas chega como array, é salvo como JSON string
export const inserirAdministrativo = ({ matricula, idiomas }) => {
  const idiomasJson = JSON.stringify(idiomas || []);
  db.runSync(
    'INSERT INTO administrativo (matricula, idiomas) VALUES (?, ?)',
    [matricula, idiomasJson]
  );
};

export const atualizarAdministrativo = ({ matricula, idiomas }) => {
  const idiomasJson = JSON.stringify(idiomas || []);
  db.runSync(
    'UPDATE administrativo SET idiomas = ? WHERE matricula = ?',
    [idiomasJson, matricula]
  );
};

export const buscarPorMatricula = (matricula) => {
  const row = db.getFirstSync(`
    SELECT f.*, a.idiomas
    FROM administrativo a
    INNER JOIN funcionario f ON a.matricula = f.matricula
    WHERE a.matricula = ?
  `, [matricula]);

  if (row && row.idiomas) {
    try {
      row.idiomas = JSON.parse(row.idiomas);
    } catch {
      row.idiomas = [];
    }
  }
  return row;
};

export const buscarTodos = () => {
  const rows = db.getAllSync(`
    SELECT f.*, a.idiomas
    FROM administrativo a
    INNER JOIN funcionario f ON a.matricula = f.matricula
    ORDER BY f.nome
  `);
  return rows.map((r) => ({
    ...r,
    idiomas: r.idiomas ? JSON.parse(r.idiomas) : [],
  }));
};
