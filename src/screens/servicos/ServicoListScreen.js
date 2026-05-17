import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Modal,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as servicoDAO from '../../database/dao/servicoDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Input from '../../components/Input';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing, radius } from '../../theme/colors';

export default function ServicoListScreen({ navigation }) {
  const { refreshKey, triggerRefresh } = useApp();
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');

  const carregar = useCallback(() => {
    try {
      setServicos(servicoDAO.buscarMaisSolicitados());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const abrirNovo = () => {
    setEditando(null);
    setCodigo('');
    setNome('');
    setModalVisible(true);
  };

  const abrirEdicao = (s) => {
    setEditando(s);
    setCodigo(s.codigo);
    setNome(s.nome);
    setModalVisible(true);
  };

  const salvar = () => {
    if (!codigo.trim() || !nome.trim()) {
      Alert.alert('Atenção', 'Código e nome são obrigatórios.');
      return;
    }
    try {
      if (editando) {
        servicoDAO.atualizarServico({ codigo: editando.codigo, nome: nome.trim() });
      } else {
        if (servicoDAO.buscarPorCodigo(codigo.trim())) {
          Alert.alert('Atenção', 'Já existe um serviço com este código.');
          return;
        }
        servicoDAO.inserirServico({ codigo: codigo.trim(), nome: nome.trim() });
      }
      setModalVisible(false);
      carregar();
      triggerRefresh();
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  const excluir = (s) => {
    confirmDialog({
      title: 'Excluir serviço',
      message: `Excluir "${s.nome}"?`,
      destructive: true,
      onConfirm: () => {
        try {
          servicoDAO.deletarServico(s.codigo);
          carregar();
          triggerRefresh();
        } catch (e) {
          Alert.alert('Erro', 'Pode haver alocações vinculadas a este serviço.');
        }
      },
    });
  };

  // Rota para relatórios
  const irParaRelatorios = () => navigation.navigate('Relatorio');

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.linkBtn} onPress={irParaRelatorios}>
          <Ionicons name="stats-chart-outline" size={16} color={colors.primary} />
          <Text style={styles.linkText}>Ver relatórios e consultas</Text>
        </TouchableOpacity>
      </View>

      {servicos.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="Nenhum serviço cadastrado"
          message="Toque no + para cadastrar um serviço extra."
        />
      ) : (
        <FlatList
          data={servicos}
          keyExtractor={(item) => item.codigo}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.codigo}>Código: {item.codigo}</Text>
                </View>
                <Badge label={`${item.total_usos} usos`} variant="info" />
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => abrirEdicao(item)} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                  <Text style={styles.actionText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => excluir(item)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  <Text style={[styles.actionText, { color: colors.danger }]}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={abrirNovo}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Modal de criar/editar */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editando ? 'Editar serviço' : 'Novo serviço'}
            </Text>
            <Input
              label="Código *"
              value={codigo}
              onChangeText={setCodigo}
              editable={!editando}
              autoCapitalize="characters"
              placeholder="Ex: S006"
            />
            <Input label="Nome *" value={nome} onChangeText={setNome} />
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button title="Salvar" onPress={salvar} style={{ flex: 1 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  headerActions: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center' },
  nome: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  codigo: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  actions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.lg,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 13, color: colors.primary, fontWeight: '500' },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
});
