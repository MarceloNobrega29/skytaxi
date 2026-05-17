import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, KeyboardAvoidingView,
  Platform, Alert, TouchableOpacity,
} from 'react-native';
import * as funcionarioDAO from '../../database/dao/funcionarioDAO';
import * as pilotoDAO from '../../database/dao/pilotoDAO';
import * as administrativoDAO from '../../database/dao/administrativoDAO';
import * as carteiraDAO from '../../database/dao/carteiraDAO';
import { useApp } from '../../context/AppContext';

import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { colors, spacing, radius } from '../../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function FuncionarioFormScreen({ route, navigation }) {
  const editando = route.params?.matricula;
  const { triggerRefresh } = useApp();

  // Comuns
  const [matricula, setMatricula] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [tipo, setTipo] = useState('piloto');

  // Piloto
  const [horasVoo, setHorasVoo] = useState('');
  const [formacao, setFormacao] = useState('');
  const [coordenadorMatricula, setCoordenadorMatricula] = useState('');
  const [pilotosDisponiveis, setPilotosDisponiveis] = useState([]);

  // Carteira (para piloto, opcional)
  const [carteiraNumero, setCarteiraNumero] = useState('');
  const [carteiraData, setCarteiraData] = useState('');
  const [carteiraOrgao, setCarteiraOrgao] = useState('');

  // Administrativo
  const [idiomas, setIdiomas] = useState([]);
  const [novoIdioma, setNovoIdioma] = useState('');

  const [errors, setErrors] = useState({});
  const [salvando, setSalvando] = useState(false);

  // Carrega lista de coordenadores possíveis
  useEffect(() => {
    try {
      const pilotos = funcionarioDAO.buscarPilotos();
      setPilotosDisponiveis(pilotos.filter((p) => p.matricula !== editando));
    } catch (e) {
      console.warn(e);
    }
  }, [editando]);

  // Modo edição
  useEffect(() => {
    if (!editando) return;
    const f = funcionarioDAO.buscarPorMatricula(editando);
    if (!f) return;
    setMatricula(f.matricula);
    setNome(f.nome);
    setTelefone(f.telefone || '');
    setRua(f.rua || '');
    setNumero(f.numero || '');
    setBairro(f.bairro || '');
    setTipo(f.tipo);

    if (f.tipo === 'piloto') {
      const p = pilotoDAO.buscarPorMatricula(editando);
      if (p) {
        setHorasVoo(String(p.horas_voo || ''));
        setFormacao(p.formacao || '');
        setCoordenadorMatricula(p.coordenador_matricula || '');
      }
      const c = carteiraDAO.buscarPorPiloto(editando);
      if (c) {
        setCarteiraNumero(c.numero);
        setCarteiraData(c.data_expedicao || '');
        setCarteiraOrgao(c.orgao_expedidor || '');
      }
    } else {
      const a = administrativoDAO.buscarPorMatricula(editando);
      if (a) {
        setIdiomas(a.idiomas || []);
      }
    }
  }, [editando]);

  const adicionarIdioma = () => {
    const v = novoIdioma.trim();
    if (!v) return;
    if (idiomas.includes(v)) return;
    setIdiomas([...idiomas, v]);
    setNovoIdioma('');
  };

  const removerIdioma = (idx) => {
    setIdiomas(idiomas.filter((_, i) => i !== idx));
  };

  const validar = () => {
    const e = {};
    if (!matricula.trim()) e.matricula = 'Matrícula obrigatória';
    if (!nome.trim()) e.nome = 'Nome obrigatório';
    if (tipo === 'administrativo' && idiomas.length === 0) {
      e.idiomas = 'Adicione pelo menos um idioma';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const salvar = () => {
    if (!validar()) return;
    setSalvando(true);
    try {
      const dadosBase = {
        matricula: matricula.trim(),
        nome: nome.trim(),
        telefone, rua, numero, bairro, tipo,
      };

      if (editando) {
        funcionarioDAO.atualizarFuncionario(dadosBase);
        if (tipo === 'piloto') {
          pilotoDAO.atualizarPiloto({
            matricula: dadosBase.matricula,
            horas_voo: parseFloat(horasVoo) || 0,
            formacao,
            coordenador_matricula: coordenadorMatricula || null,
          });
        } else {
          administrativoDAO.atualizarAdministrativo({
            matricula: dadosBase.matricula,
            idiomas,
          });
        }
      } else {
        funcionarioDAO.inserirFuncionario(dadosBase);
        if (tipo === 'piloto') {
          pilotoDAO.inserirPiloto({
            matricula: dadosBase.matricula,
            horas_voo: parseFloat(horasVoo) || 0,
            formacao,
            coordenador_matricula: coordenadorMatricula || null,
          });
          if (carteiraNumero.trim()) {
            carteiraDAO.inserirCarteira({
              numero: carteiraNumero.trim(),
              data_expedicao: carteiraData,
              orgao_expedidor: carteiraOrgao,
              piloto_matricula: dadosBase.matricula,
            });
          }
        } else {
          administrativoDAO.inserirAdministrativo({
            matricula: dadosBase.matricula,
            idiomas,
          });
        }
      }

      triggerRefresh();
      Alert.alert('Sucesso', editando ? 'Funcionário atualizado.' : 'Funcionário cadastrado.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', e.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Tipo */}
        <Text style={styles.sectionLabel}>TIPO DE FUNCIONÁRIO</Text>
        <View style={styles.tipoRow}>
          <TouchableOpacity
            style={[styles.tipoBtn, tipo === 'piloto' && styles.tipoBtnAtivo]}
            onPress={() => !editando && setTipo('piloto')}
            disabled={!!editando}
          >
            <Ionicons name="airplane" size={18} color={tipo === 'piloto' ? '#FFF' : colors.textSecondary} />
            <Text style={[styles.tipoText, tipo === 'piloto' && styles.tipoTextAtivo]}>Piloto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tipoBtn, tipo === 'administrativo' && styles.tipoBtnAtivo]}
            onPress={() => !editando && setTipo('administrativo')}
            disabled={!!editando}
          >
            <Ionicons name="briefcase" size={18} color={tipo === 'administrativo' ? '#FFF' : colors.textSecondary} />
            <Text style={[styles.tipoText, tipo === 'administrativo' && styles.tipoTextAtivo]}>Admin</Text>
          </TouchableOpacity>
        </View>

        {/* Dados básicos */}
        <Text style={styles.sectionLabel}>DADOS PESSOAIS</Text>
        <Input
          label="Matrícula *"
          value={matricula}
          onChangeText={setMatricula}
          editable={!editando}
          error={errors.matricula}
          autoCapitalize="characters"
        />
        <Input label="Nome completo *" value={nome} onChangeText={setNome} error={errors.nome} />
        <Input label="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />

        <Text style={styles.sectionLabel}>ENDEREÇO</Text>
        <Input label="Rua" value={rua} onChangeText={setRua} />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Input label="Número" value={numero} onChangeText={setNumero} keyboardType="numeric" style={{ flex: 1 }} />
          <Input label="Bairro" value={bairro} onChangeText={setBairro} style={{ flex: 2 }} />
        </View>

        {/* Específicos do tipo */}
        {tipo === 'piloto' ? (
          <>
            <Text style={styles.sectionLabel}>DADOS DO PILOTO</Text>
            <Input label="Horas de voo" value={horasVoo} onChangeText={setHorasVoo} keyboardType="numeric" />
            <Input label="Formação" value={formacao} onChangeText={setFormacao} />

            <Text style={styles.subLabel}>Coordenador (opcional)</Text>
            <View style={styles.coordList}>
              <TouchableOpacity
                style={[styles.coordChip, !coordenadorMatricula && styles.coordChipAtivo]}
                onPress={() => setCoordenadorMatricula('')}
              >
                <Text style={[styles.coordText, !coordenadorMatricula && styles.coordTextAtivo]}>Nenhum</Text>
              </TouchableOpacity>
              {pilotosDisponiveis.map((p) => (
                <TouchableOpacity
                  key={p.matricula}
                  style={[styles.coordChip, coordenadorMatricula === p.matricula && styles.coordChipAtivo]}
                  onPress={() => setCoordenadorMatricula(p.matricula)}
                >
                  <Text style={[styles.coordText, coordenadorMatricula === p.matricula && styles.coordTextAtivo]}>
                    {p.nome}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {!editando && (
              <>
                <Text style={styles.sectionLabel}>CARTEIRA (opcional)</Text>
                <Input label="Número da carteira" value={carteiraNumero} onChangeText={setCarteiraNumero} />
                <Input
                  label="Data de expedição (YYYY-MM-DD)"
                  value={carteiraData}
                  onChangeText={setCarteiraData}
                  placeholder="2020-05-10"
                />
                <Input label="Órgão expedidor" value={carteiraOrgao} onChangeText={setCarteiraOrgao} />
              </>
            )}
          </>
        ) : (
          <>
            <Text style={styles.sectionLabel}>IDIOMAS FALADOS</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
              <Input
                label="Adicionar idioma"
                value={novoIdioma}
                onChangeText={setNovoIdioma}
                placeholder="Ex: Inglês"
                style={{ flex: 1 }}
              />
              <Button
                title="+"
                onPress={adicionarIdioma}
                variant="outline"
                style={{ paddingHorizontal: 16, marginBottom: spacing.md }}
              />
            </View>
            {errors.idiomas ? <Text style={styles.errorText}>{errors.idiomas}</Text> : null}
            <View style={styles.idiomaList}>
              {idiomas.map((i, idx) => (
                <TouchableOpacity key={idx} onPress={() => removerIdioma(idx)}>
                  <Badge label={`${i}  ✕`} variant="admin" />
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Button
          title={editando ? 'Atualizar' : 'Cadastrar'}
          onPress={salvar}
          loading={salvando}
          fullWidth
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg, paddingBottom: 40 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  subLabel: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: 6 },
  tipoRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  tipoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipoBtnAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  tipoText: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
  tipoTextAtivo: { color: '#FFF', fontWeight: '600' },
  coordList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  coordChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  coordChipAtivo: { backgroundColor: colors.primary },
  coordText: { fontSize: 12, color: colors.textSecondary },
  coordTextAtivo: { color: '#FFF', fontWeight: '600' },
  idiomaList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 4 },
  errorText: { fontSize: 12, color: colors.danger, marginBottom: 8 },
});
