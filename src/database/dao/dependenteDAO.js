import db from '../database';

export const inserirDependente = ({ nome, data_nascimento, grau_parentesco, cliente_cpf }) => {
  db.runSync(
    `INSERT INTO dependente (nome, data_nascimento, grau_parentesco, cliente_cpf)
     VALUES (?, ?, ?, ?)`,
    [nome, data_nascimento, grau_parentesco, cliente_cpf]
  );
};

export const buscarPorCliente = (clienteCpf) => {
  return db.getAllSync(
    'SELECT * FROM dependente WHERE cliente_cpf = ? ORDER BY nome',
    [clienteCpf]
  );
};

export const buscarPorId = (id) => {
  return db.getFirstSync('SELECT * FROM dependente WHERE id = ?', [id]);
};

export const atualizarDependente = ({ id, nome, data_nascimento, grau_parentesco }) => {
  db.runSync(
    `UPDATE dependente
     SET nome = ?, data_nascimento = ?, grau_parentesco = ?
     WHERE id = ?`,
    [nome, data_nascimento, grau_parentesco, id]
  );
};

export const deletarDependente = (id) => {
  db.runSync('DELETE FROM dependente WHERE id = ?', [id]);
};
