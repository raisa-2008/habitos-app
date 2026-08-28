import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import {
  getDB,
  buscarHabitos,
  criarHabito,
  atualizarHabito,
  deletarHabito,
  buscarEstatisticas,
} from '../database/database';

export default function App() {
  const [nome, setNome] = useState('');
  const [frequencia, setFrequencia] = useState('');
  const [habitos, setHabitos] = useState<any[]>([]);
  const [estatisticas, setEstatisticas] = useState({ total: 0, concluidos: 0 });

  useEffect(() => {
    inicializar();
  }, []);

  async function inicializar() {
    try {
      await getDB();
      await carregarDados();
    } catch (error) {
      console.error(error);
    }
  }

  async function carregarDados() {
    try {
      const lista = await buscarHabitos();
      const stats = await buscarEstatisticas();
      setHabitos(lista);
      setEstatisticas(stats);
    } catch (error) {
      console.error(error);
    }
  }

  async function adicionar() {
    if (!nome.trim() || !frequencia.trim()) {
      Alert.alert('Atenção', 'Preencha o nome e a frequência.');
      return;
    }

    try {
      await criarHabito(nome.trim(), frequencia.trim());
      setNome('');
      setFrequencia('');
      await carregarDados();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível adicionar o hábito.');
    }
  }

  async function alternarConclusao(item: any) {
    try {
      const novoStatus = item.concluido === 1 ? 0 : 1;
      await atualizarHabito(item.id, novoStatus);
      await carregarDados();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o hábito.');
    }
  }

  async function excluir(id: number) {
    try {
      await deletarHabito(id);
      await carregarDados();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível excluir o hábito.');
    }
  }

  function renderItem({ item }: any) {
    const concluido = item.concluido === 1;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.acaoBotao}
          onPress={() => alternarConclusao(item)}
        >
          <Feather
            name={concluido ? 'check-square' : 'square'}
            size={24}
            color="#222"
          />
          <Text style={styles.acaoTexto}>Concluir</Text>
        </TouchableOpacity>

        <View style={styles.textos}>
          <Text style={[styles.nome, concluido && styles.nomeConcluido]}>
            {item.nome}
          </Text>
          <Text style={[styles.frequencia, concluido && styles.nomeConcluido]}>
            {item.frequencia}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.acaoBotao}
          onPress={() => excluir(item.id)}
        >
          <Feather name="trash-2" size={24} color="#222" />
          <Text style={styles.acaoTexto}>Remover</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.tituloHeader}>CONTROLE DE HÁBITOS</Text>

      {/* Desafio Extra: Estatísticas */}
      {estatisticas.total > 0 && (
        <Text style={styles.estatisticas}>
          {estatisticas.concluidos} de {estatisticas.total} hábitos concluídos hoje
        </Text>
      )}

      {/* Formulário */}
      <View style={styles.formContainer}>
        <View style={styles.formTituloContainer}>
          <Feather name="plus-circle" size={20} color="#5B9A8B" />
          <Text style={styles.formTitulo}>ADICIONAR NOVO</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Nome do Hábito:</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Frequência:</Text>
          <TextInput
            style={styles.input}
            value={frequencia}
            onChangeText={setFrequencia}
          />
        </View>

        <TouchableOpacity style={styles.botaoSalvar} onPress={adicionar}>
          <Text style={styles.botaoSalvarTexto}>SALVAR HÁBITO</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sessaoTitulo}>MEUS HÁBITOS DIÁRIOS</Text>

      {/* Lista de Hábitos */}
      {habitos.length === 0 ? (
        <View style={styles.vazioContainer}>
          <Text style={styles.vazio}>Nenhum hábito cadastrado ainda.</Text>
        </View>
      ) : (
        <FlatList
          data={habitos}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lista}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  tituloHeader: {
    fontSize: 26,
    fontWeight: '900',
    color: '#222',
    textAlign: 'center',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  estatisticas: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    fontWeight: '600',
  },
  formContainer: {
    borderWidth: 2,
    borderColor: '#333',
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
    backgroundColor: '#FFF',
  },
  formTituloContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  formTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B9A8B',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: '#444',
    marginRight: 10,
  },
  input: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
    fontSize: 16,
    paddingBottom: 2,
    color: '#222',
  },
  botaoSalvar: {
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#222',
    borderRadius: 25,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  botaoSalvarTexto: {
    color: '#222',
    fontSize: 16,
    fontWeight: '900',
  },
  sessaoTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 10,
  },
  lista: {
    paddingBottom: 30,
  },
  card: {
    borderWidth: 2,
    borderColor: '#333',
    backgroundColor: '#FFF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  acaoBotao: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  acaoTexto: {
    fontSize: 12,
    color: '#222',
    marginTop: 4,
  },
  textos: {
    flex: 1,
    paddingHorizontal: 10,
  },
  nome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  nomeConcluido: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  frequencia: {
    fontSize: 14,
    color: '#555',
    marginTop: 2,
  },
  vazioContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  vazio: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
});
