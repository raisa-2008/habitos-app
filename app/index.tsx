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

import {
  getDB,
  buscarHabitos,
  criarHabito,
  atualizarHabito,
  deletarHabito,
} from '../database/database';

export default function App() {
  const [nome, setNome] = useState('');
  const [frequencia, setFrequencia] = useState('');
  const [habitos, setHabitos] = useState<any[]>([]);

  useEffect(() => {
    inicializar();
  }, []);

  async function inicializar() {
    try {
      await getDB();
      await carregarHabitos();
    } catch (error) {
      console.error(error);
    }
  }

  async function carregarHabitos() {
    try {
      const lista = await buscarHabitos();
      setHabitos(lista);
    } catch (error) {
      console.error(error);
    }
  }

  async function adicionar() {
    if (!nome.trim() || !frequencia.trim()) {
      Alert.alert(
        'Atenção',
        'Preencha o nome e a frequência.'
      );
      return;
    }

    try {
      await criarHabito(
        nome.trim(),
        frequencia.trim()
      );

      setNome('');
      setFrequencia('');

      await carregarHabitos();
    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível adicionar o hábito.'
      );
    }
  }

  async function alternarConclusao(item: any) {
    try {
      const novoStatus =
        item.concluido === 1 ? 0 : 1;

      await atualizarHabito(
        item.id,
        novoStatus
      );

      await carregarHabitos();
    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível atualizar o hábito.'
      );
    }
  }

  async function excluir(id: number) {
    try {
      await deletarHabito(id);
      await carregarHabitos();
    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível excluir o hábito.'
      );
    }
  }

  function renderItem({ item }: any) {
    const concluido = item.concluido === 1;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.conteudo}
          onPress={() => alternarConclusao(item)}
        >
          <View
            style={[
              styles.checkbox,
              concluido && styles.checkboxConcluido,
            ]}
          >
            {concluido && (
              <Text style={styles.check}>✓</Text>
            )}
          </View>

          <View style={styles.textos}>
            <Text
              style={[
                styles.nome,
                concluido && styles.nomeConcluido,
              ]}
            >
              {item.nome}
            </Text>

            <Text style={styles.frequencia}>
              Frequência: {item.frequencia}
            </Text>

            <Text style={styles.status}>
              {concluido
                ? 'Concluído'
                : 'Pendente'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.excluir}
          onPress={() => excluir(item.id)}
        >
          <Text style={styles.excluirTexto}>
            Excluir
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>
        Meus Hábitos
      </Text>

      <Text style={styles.subtitulo}>
        Organize suas metas diárias
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Nome do hábito"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        style={styles.input}
        placeholder="Frequência (Diário, Semanal...)"
        value={frequencia}
        onChangeText={setFrequencia}
      />

      <TouchableOpacity
        style={styles.botao}
        onPress={adicionar}
      >
        <Text style={styles.botaoTexto}>
          + Adicionar Hábito
        </Text>
      </TouchableOpacity>

      {habitos.length === 0 ? (
        <View style={styles.vazioContainer}>
          <Text style={styles.vazio}>
            Nenhum hábito cadastrado ainda.
          </Text>

          <Text style={styles.vazioSubtexto}>
            Adicione seu primeiro hábito acima.
          </Text>
        </View>
      ) : (
        <FlatList
          data={habitos}
          keyExtractor={(item) =>
            item.id.toString()
          }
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
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#222',
  },

  subtitulo: {
    fontSize: 16,
    color: '#777',
    marginTop: 5,
    marginBottom: 25,
  },

  input: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  botao: {
    backgroundColor: '#222',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 25,
  },

  botaoTexto: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  lista: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  conteudo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#999',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  checkboxConcluido: {
    backgroundColor: '#222',
    borderColor: '#222',
  },

  check: {
    color: '#FFF',
    fontWeight: 'bold',
  },

  textos: {
    flex: 1,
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
    color: '#777',
    marginTop: 3,
  },

  status: {
    fontSize: 13,
    color: '#777',
    marginTop: 3,
  },

  excluir: {
    padding: 8,
    marginLeft: 8,
  },

  excluirTexto: {
    color: '#D33',
    fontWeight: 'bold',
  },

  vazioContainer: {
    alignItems: 'center',
    marginTop: 50,
  },

  vazio: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#666',
  },

  vazioSubtexto: {
    fontSize: 14,
    color: '#999',
    marginTop: 6,
  },
});
