import db from '../database';

export const inserirFuncionario = ({ matricula, nome, telefone, rua, numero, bairro, tipo }) => {
  db.runSync(
    `INSERT INTO funcionario (matricula, nome, telefone, rua, numero, bairro, tipo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [matricula, nome, telefone, rua, numero, bairro, tipo]
  );
};

export const buscarTodos = () => {
  return db.getAllSync('SELECT * FROM funcionario ORDER BY nome');
};

export const buscarPorMatricula = (matricula) => {
  return db.getFirstSync('SELECT * FROM funcionario WHERE matricula = ?', [matricula]);
};

export const atualizarFuncionario = ({ matricula, nome, telefone, rua, numero, bairro }) => {
  db.runSync(
    `UPDATE funcionario
     SET nome = ?, telefone = ?, rua = ?, numero = ?, bairro = ?
     WHERE matricula = ?`,
    [nome, telefone, rua, numero, bairro, matricula]
  );
};

export const deletarFuncionario = (matricula) => {
  db.runSync('DELETE FROM funcionario WHERE matricula = ?', [matricula]);
};

export const buscarPilotos = () => {
  return db.getAllSync(`
    SELECT f.*, p.horas_voo, p.formacao, p.coordenador_matricula
    FROM funcionario f
    INNER JOIN piloto p ON f.matricula = p.matricula
    ORDER BY f.nome
  `);
};

export const buscarAdministrativos = () => {
  return db.getAllSync(`
    SELECT f.*, a.idiomas
    FROM funcionario f
    INNER JOIN administrativo a ON f.matricula = a.matricula
    ORDER BY f.nome
  `);
};

export const buscarSubordinados = (coordenadorMatricula) => {
  return db.getAllSync(`
    SELECT f.*, p.horas_voo, p.formacao
    FROM piloto p
    INNER JOIN funcionario f ON p.matricula = f.matricula
    WHERE p.coordenador_matricula = ?
    ORDER BY f.nome
  `, [coordenadorMatricula]);
};
