import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text } from 'react-native';

import * as carteiraDAO from '../../database/dao/carteiraDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';

export default function CarteiraScreen({ route, navigation }) {
  const { matricula } = route.params;
  const { triggerRefresh } = useApp();

  const [numero, setNumero] = useState('');
  const [data, setData] = useState('');
  const [orgao, setOrgao] = useState('');
  const [existente, setExistente] = useState(null);

  useEffect(() => {
    const c = carteiraDAO.buscarPorPiloto(matricula);
    if (c) {
      setExistente(c);
      setNumero(c.numero);
      setData(c.data_expedicao || '');
      setOrgao(c.orgao_expedidor || '');
    }
  }, [matricula]);

  const salvar = () => {
    if (!numero.trim()) {
      Alert.alert('Atenção', 'O número da carteira é obrigatório.');
      return;
    }
    try {
      if (existente) {
        carteiraDAO.atualizarCarteira({
          numero: existente.numero,
          data_expedicao: data,
          orgao_expedidor: orgao,
        });
      } else {
        carteiraDAO.inserirCarteira({
          numero: numero.trim(),
          data_expedicao: data,
          orgao_expedidor: orgao,
          piloto_matricula: matricula,
        });
      }
      triggerRefresh();
      Alert.alert('Sucesso', 'Carteira salva.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Erro', e.message || 'Falha ao salvar.');
    }
  };

  const excluir = () => {
    if (!existente) return;
    confirmDialog({
      title: 'Excluir carteira',
      message: 'Confirma a exclusão da carteira?',
      destructive: true,
      onConfirm: () => {
        carteiraDAO.deletarCarteira(existente.numero);
        triggerRefresh();
        navigation.goBack();
      },
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Text style={styles.title}>
          {existente ? 'Carteira do piloto' : 'Cadastrar carteira'}
        </Text>
        <Input
          label="Número *"
          value={numero}
          onChangeText={setNumero}
          editable={!existente}
          autoCapitalize="characters"
        />
        <Input
          label="Data de expedição (YYYY-MM-DD)"
          value={data}
          onChangeText={setData}
          placeholder="2020-05-10"
        />
        <Input label="Órgão expedidor" value={orgao} onChangeText={setOrgao} placeholder="ANAC" />

        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Button title={existente ? 'Atualizar' : 'Cadastrar'} onPress={salvar} fullWidth />
          {existente ? (
            <Button title="Excluir" variant="danger" onPress={excluir} fullWidth />
          ) : null}
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  title: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
});
