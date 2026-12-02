
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  listarSolicitacoes,
  concluirSolicitacao,
  cancelarSolicitacao,
  Solicitacao,
} from '@/services/solicitacaoService';
import { formatarData } from '@/utils/data';
import { LinkDetalhes } from '@/components/LinkDetalhes';
import { avisar, confirmar } from '@/utils/dialogo';

export default function AtendimentosScreen() {
  const router = useRouter();

  const [atendimentos, setAtendimentos] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [concluindo, setConcluindo] = useState<number | null>(null);
  const [cancelando, setCancelando] = useState<number | null>(null);

  const carregarAtendimentos = useCallback(async () => {
    try {
      const dados = await listarSolicitacoes();

      setAtendimentos(
        dados.filter((item) => item.status === 'ACEITA')
      );
      setErro('');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar os atendimentos.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarAtendimentos();
    }, [carregarAtendimentos])
  );

  async function handleConcluir(id: number) {
    try {
      setConcluindo(id);

      await concluirSolicitacao(id);

      if (Platform.OS === 'web') {
        window.alert('Atendimento concluído com sucesso!');
      } else {
        Alert.alert('Sucesso', 'Atendimento concluído com sucesso!');
      }

      await carregarAtendimentos();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível concluir o atendimento.'
      );
    } finally {
      setConcluindo(null);
    }
  }

  function confirmarConclusao(id: number) {
    if (Platform.OS === 'web') {
      if (window.confirm('Deseja marcar este atendimento como concluído?')) {
        handleConcluir(id);
      }

      return;
    }

    Alert.alert(
      'Concluir atendimento',
      'Tem certeza de que deseja concluir este serviço?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Concluir',
          onPress: () => handleConcluir(id),
        },
      ]
    );
  }

  async function handleCancelar(id: number) {
    const ok = await confirmar(
      'Cancelar visita',
      'A visita será cancelada para o tutor também. Deseja continuar?',
      'Cancelar visita'
    );

    if (!ok) {
      return;
    }

    try {
      setCancelando(id);

      await cancelarSolicitacao(id);

      avisar('Visita cancelada', 'A visita foi cancelada.');
      await carregarAtendimentos();
    } catch (error) {
      avisar(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível cancelar a visita.'
      );
    } finally {
      setCancelando(null);
    }
  }

  function renderItem({ item }: { item: Solicitacao }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.gatoNome}>
            🐱 {item.Gato?.nome || 'Gatinho'}
          </Text>

          <Text style={styles.status}>ACEITA</Text>
        </View>

        {item.Gato?.Cliente ? (
          <Text style={styles.info}>
            Tutor: {item.Gato.Cliente.nome}
          </Text>
        ) : null}

        <Text style={styles.info}>
          Raça: {item.Gato?.raca || 'Não informada'}
        </Text>

        <Text style={styles.info}>
          Idade: {item.Gato?.idade ?? 'Não informada'} anos
        </Text>

        <View style={styles.divider} />

        <Text style={styles.info}>
          📅 Data: {formatarData(item.dataVisita)}
        </Text>

        <Text style={styles.info}>
          🕒 Horário: {item.horario}
        </Text>

        <Text style={styles.info}>
          ✨ Serviços: {item.servicos}
        </Text>

        <Text style={styles.info}>
          💰 Valor: R$ {Number(item.valor).toFixed(2).replace('.', ',')}
        </Text>

        <LinkDetalhes id={item.id} />

        {item.observacoes ? (
          <Text style={styles.observacoes}>
            Observações: {item.observacoes}
          </Text>
        ) : null}

        <TouchableOpacity
          style={styles.completeButton}
          onPress={() => confirmarConclusao(item.id)}
          disabled={concluindo === item.id}
          activeOpacity={0.8}
        >
          <Text style={styles.completeButtonText}>
            {concluindo === item.id
              ? 'Concluindo...'
              : 'Marcar como concluído'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => handleCancelar(item.id)}
          disabled={cancelando === item.id}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>
            {cancelando === item.id ? 'Cancelando...' : 'Cancelar visita'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
        onPress={() => router.replace('/(cuidador)/explorar')}
        >
        <Text style={styles.back}>‹ Explorar solicitações</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Meus atendimentos</Text>
        <Text style={styles.subtitle}>
          Acompanhe os serviços que você aceitou ♡
        </Text>
      </View>

      {carregando ? (
        <ActivityIndicator
          size="large"
          color="#673AB7"
          style={styles.loading}
        />
      ) : (
        <FlatList
          data={atendimentos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshing={atualizando}
          onRefresh={async () => {
            setAtualizando(true);
            await carregarAtendimentos();
            setAtualizando(false);
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🐾</Text>
              <Text style={styles.emptyTitle}>
                {erro ? 'Não foi possível carregar' : 'Nenhum atendimento em andamento'}
              </Text>
              <Text style={styles.emptyText}>
                {erro || 'Os serviços que você aceitar aparecerão aqui.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCF9FF',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 22,
  },
  back: {
    color: '#673AB7',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 22,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#310B52',
  },
  subtitle: {
    fontSize: 14,
    color: '#8D7A9E',
    marginTop: 7,
  },
  loading: {
    marginTop: 50,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F0E6FA',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  gatoNome: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#310B52',
  },
  status: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#397B55',
    backgroundColor: '#E5F5EA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  info: {
    fontSize: 13,
    color: '#59476A',
    marginBottom: 9,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0E6FA',
    marginVertical: 12,
  },
  observacoes: {
    fontSize: 13,
    color: '#8D7A9E',
    marginTop: 5,
    lineHeight: 20,
  },
  completeButton: {
    height: 46,
    backgroundColor: '#673AB7',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  cancelButton: {
    height: 46,
    backgroundColor: '#FCE8F1',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#D64B8C',
    fontWeight: 'bold',
    fontSize: 13,
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyTitle: {
    color: '#310B52',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyText: {
    color: '#8D7A9E',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
  },
});
