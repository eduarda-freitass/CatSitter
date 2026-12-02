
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
  aceitarSolicitacao,
  Solicitacao,
} from '@/services/solicitacaoService';
import { formatarData } from '@/utils/data';
import { LinkDetalhes } from '@/components/LinkDetalhes';

export default function SolicitacoesScreen() {
  const router = useRouter();

  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [aceitando, setAceitando] = useState<number | null>(null);

  const carregarSolicitacoes = useCallback(async () => {
    try {
      const dados = await listarSolicitacoes();

      setSolicitacoes(
        dados.filter((item) => item.status === 'PENDENTE')
      );
      setErro('');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar as solicitações.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarSolicitacoes();
    }, [carregarSolicitacoes])
  );

  async function handleAceitar(id: number) {
    try {
      setAceitando(id);

      await aceitarSolicitacao(id);

      if (Platform.OS === 'web') {
        window.alert('Solicitação aceita com sucesso!');
      } else {
        Alert.alert('Sucesso', 'Solicitação aceita com sucesso!');
      }

      await carregarSolicitacoes();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível aceitar a solicitação.'
      );
    } finally {
      setAceitando(null);
    }
  }

  function confirmarAceite(id: number) {
    if (Platform.OS === 'web') {
      if (window.confirm('Deseja aceitar esta solicitação?')) {
        handleAceitar(id);
      }

      return;
    }

    Alert.alert(
      'Aceitar solicitação',
      'Deseja aceitar este atendimento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aceitar',
          onPress: () => handleAceitar(id),
        },
      ]
    );
  }

  function renderItem({ item }: { item: Solicitacao }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.gatoNome}>
            🐱 {item.Gato?.nome || 'Gatinho'}
          </Text>

          <Text style={styles.status}>PENDENTE</Text>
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
          style={styles.acceptButton}
          onPress={() => confirmarAceite(item.id)}
          disabled={aceitando === item.id}
          activeOpacity={0.8}
        >
          <Text style={styles.acceptButtonText}>
            {aceitando === item.id ? 'Aceitando...' : 'Aceitar solicitação'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
        onPress={() => router.replace('/(cuidador)/visitas')}
        >
        <Text style={styles.back}>‹ Minhas visitas</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Solicitações disponíveis</Text>
        <Text style={styles.subtitle}>
          Encontre novos gatinhos para cuidar ♡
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
          data={solicitacoes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshing={atualizando}
          onRefresh={async () => {
            setAtualizando(true);
            await carregarSolicitacoes();
            setAtualizando(false);
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🐾</Text>
              <Text style={styles.emptyTitle}>
                {erro ? 'Não foi possível carregar' : 'Nenhuma solicitação disponível'}
              </Text>
              <Text style={styles.emptyText}>
                {erro || 'Quando um tutor solicitar um serviço, ele aparecerá aqui.'}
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
    color: '#B66A19',
    backgroundColor: '#FFF0D9',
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
  acceptButton: {
    height: 46,
    backgroundColor: '#673AB7',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  acceptButtonText: {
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
