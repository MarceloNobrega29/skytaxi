import db from '../database';

// Cria uma alocação completa + serviços extras (transação manual)
export const criarAlocacao = ({
  cidade_destino,
  data_partida,
  hora_partida,
  cliente_cpf,
  aviao_id,
  atendente_matricula,
  piloto_matricula,
  servicos = [],
}) => {
  db.execSync('BEGIN');
  try {
    const result = db.runSync(
      `INSERT INTO alocacao
       (cidade_destino, data_partida, hora_partida, status,
        cliente_cpf, aviao_id, atendente_matricula, piloto_matricula)
       VALUES (?, ?, ?, 'agendado', ?, ?, ?, ?)`,
      [cidade_destino, data_partida, hora_partida,
       cliente_cpf, aviao_id, atendente_matricula, piloto_matricula]
    );
    const alocacaoId = result.lastInsertRowId;

    servicos.forEach((codigo) => {
      db.runSync(
        'INSERT INTO alocacao_servico (alocacao_id, servico_codigo) VALUES (?, ?)',
        [alocacaoId, codigo]
      );
    });

    db.execSync('COMMIT');
    return alocacaoId;
  } catch (e) {
    db.execSync('ROLLBACK');
    throw e;
  }
};

export const buscarTodas = () => {
  return db.getAllSync(`
    SELECT al.*,
           c.nome AS cliente_nome,
           fp.nome AS piloto_nome,
           fa.nome AS atendente_nome,
           av.modelo AS aviao_modelo
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    ORDER BY al.data_partida DESC, al.hora_partida DESC
  `);
};

export const buscarPorId = (id) => {
  return db.getFirstSync(`
    SELECT al.*,
           c.nome AS cliente_nome,
           fp.nome AS piloto_nome,
           fa.nome AS atendente_nome,
           av.modelo AS aviao_modelo,
           av.cap_minima, av.cap_maxima,
           h.localizacao AS hangar_localizacao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    LEFT JOIN hangar h ON av.hangar_id = h.id
    WHERE al.id = ?
  `, [id]);
};

export const buscarPorCliente = (clienteCpf) => {
  return db.getAllSync(`
    SELECT al.*, av.modelo AS aviao_modelo
    FROM alocacao al
    JOIN aviao av ON al.aviao_id = av.identificacao
    WHERE al.cliente_cpf = ?
    ORDER BY al.data_partida DESC
  `, [clienteCpf]);
};

export const buscarPorPiloto = (pilotoMatricula) => {
  return db.getAllSync(`
    SELECT al.*, c.nome AS cliente_nome, av.modelo AS aviao_modelo
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN aviao av ON al.aviao_id = av.identificacao
    WHERE al.piloto_matricula = ?
    ORDER BY al.data_partida DESC
  `, [pilotoMatricula]);
};

export const buscarPorPeriodo = (dataInicio, dataFim) => {
  return db.getAllSync(`
    SELECT al.*, c.nome AS cliente_nome, fp.nome AS piloto_nome
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    WHERE al.data_partida BETWEEN ? AND ?
    ORDER BY al.data_partida
  `, [dataInicio, dataFim]);
};

export const buscarServicosDeAlocacao = (alocacaoId) => {
  return db.getAllSync(`
    SELECT s.codigo, s.nome
    FROM alocacao_servico als
    INNER JOIN servico s ON als.servico_codigo = s.codigo
    WHERE als.alocacao_id = ?
    ORDER BY s.nome
  `, [alocacaoId]);
};

export const cancelarAlocacao = (id) => {
  db.runSync("UPDATE alocacao SET status = 'cancelado' WHERE id = ?", [id]);
};

export const concluirAlocacao = (id) => {
  db.runSync("UPDATE alocacao SET status = 'concluido' WHERE id = ?", [id]);
};

export const deletarAlocacao = (id) => {
  db.runSync('DELETE FROM alocacao WHERE id = ?', [id]);
};

// Consulta Q4 (Piloto e atendente por alocação - tela de relatórios)
export const consultaPilotoAtendentePorAlocacao = () => {
  return db.getAllSync(`
    SELECT al.id, al.cidade_destino, al.data_partida, al.hora_partida, al.status,
           c.nome AS cliente,
           fp.nome AS piloto,
           fa.nome AS atendente,
           av.modelo AS aviao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    ORDER BY al.data_partida DESC
  `);
};
