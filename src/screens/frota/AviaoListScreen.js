import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as aviaoDAO from '../../database/dao/aviaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';

export default function AviaoListScreen({ route, navigation }) {
  const { refreshKey } = useApp();
  const hangarIdFiltro = route.params?.hangarId;
  const [avioes, setAvioes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroHangar, setFiltroHangar] = useState(hangarIdFiltro || null);
  const [hangares, setHangares] = useState([]);

  const carregar = useCallback(() => {
    try {
      let lista;
      if (filtroHangar) {
        lista = aviaoDAO.buscarPorHangar(filtroHangar);
      } else {
        lista = aviaoDAO.buscarTodos();
      }
      setAvioes(lista);
      setHangares(hangarDAO.buscarTodos());
    } finally {
      setLoading(false);
    }
  }, [filtroHangar]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <TouchableOpacity
          style={[styles.chip, !filtroHangar && styles.chipAtivo]}
          onPress={() => setFiltroHangar(null)}
        >
          <Text style={[styles.chipText, !filtroHangar && styles.chipTextAtivo]}>Todos</Text>
        </TouchableOpacity>
        {hangares.map((h) => (
          <TouchableOpacity
            key={h.id}
            style={[styles.chip, filtroHangar === h.id && styles.chipAtivo]}
            onPress={() => setFiltroHangar(h.id)}
          >
            <Text style={[styles.chipText, filtroHangar === h.id && styles.chipTextAtivo]}>
              {h.localizacao.substring(0, 25)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {avioes.length === 0 ? (
        <EmptyState
          icon="airplane-outline"
          title="Nenhum avião cadastrado"
          message="Cadastre um hangar primeiro, depois adicione aviões."
        />
      ) : (
        <FlatList
          data={avioes}
          keyExtractor={(item) => item.identificacao}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('AviaoForm', { identificacao: item.identificacao })}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.identificacao}>{item.identificacao}</Text>
                  <Text style={styles.modelo}>{item.modelo}</Text>
                </View>
                <Ionicons name="airplane" size={32} color={colors.primary} />
              </View>
              <View style={styles.metaRow}>
                <Badge label={`👥 ${item.cap_minima}-${item.cap_maxima} pax`} variant="info" />
                {item.hangar_localizacao ? (
                  <Badge label={`🏢 ${item.hangar_localizacao.substring(0, 25)}`} variant="neutral" />
                ) : null}
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AviaoForm', {})}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF' },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center' },
  identificacao: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  modelo: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
  },
});
