
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  listarSolicitacoes,
  Solicitacao,
} from '../services/solicitacaoService';
import { mensagemDeErro } from '../services/perfilService';
import { formatarData } from '../utils/data';
import { Cabecalho } from '@/components/ui';
import { obterSessao } from '@/services/authService';

export default function HistoricoScreen() {
  const [historico, setHistorico] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [ehCuidador, setEhCuidador] = useState(false);

  const carregarHistorico = async () => {
    try {
      const sessao = await obterSessao();
      setEhCuidador(sessao?.usuario.tipo === 'cuidador');
      const dados = await listarSolicitacoes();

      const concluidas = dados.filter(
        (item) => item.status === 'CONCLUIDA'
      ).sort((a, b) =>
        `${b.dataVisita} ${b.horario}`.localeCompare(`${a.dataVisita} ${a.horario}`)
      );

      const animaisUnicos = concluidas.filter(
        (item, index, lista) =>
          lista.findIndex(
            (outro) => outro.gatoId === item.gatoId
          ) === index
      );

      setHistorico(animaisUnicos);
      setErro('');
    } catch (error) {
      setErro(mensagemDeErro(error));
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, [])
  );

  const renderItem = ({ item }: { item: Solicitacao }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.nomeGato}>
          🐱 {item.Gato?.nome || 'Gatinho'}
        </Text>

        <Text style={styles.status}>Concluído</Text>
      </View>

      <Text style={styles.detalhe}>
        Raça: {item.Gato?.raca || 'Não informada'}
      </Text>

      <Text style={styles.detalhe}>
        Idade: {item.Gato?.idade != null ? `${item.Gato.idade} ${item.Gato.idade === 1 ? 'ano' : 'anos'}` : 'Não informada'}
      </Text>

      <View style={styles.divisor} />

      {ehCuidador ? (
        <Text style={styles.detalhe}>Tutor: {item.Gato?.Cliente?.nome ?? 'Não informado'}</Text>
      ) : item.Cuidador ? (
        <Text style={styles.detalhe}>Cuidador: {item.Cuidador.nome}</Text>
      ) : null}

      <Text style={styles.detalhe}>
        Último atendimento: {formatarData(item.dataVisita)}
      </Text>

      <Text style={styles.detalhe}>
        Horário: {item.horario}
      </Text>

      <Text style={styles.detalhe}>
        Serviços: {item.servicos}
      </Text>

      <Text style={styles.valor}>
        Valor: R$ {Number(item.valor).toFixed(2).replace('.', ',')}
      </Text>
    </View>
  );

  if (carregando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="#B65BC8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Cabecalho
        voltar
        titulo="Últimas visitas"
        subtitulo="A visita concluída mais recente de cada gato."
      />

      <FlatList
        data={historico}
        keyExtractor={(item) => String(item.gatoId)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={async () => {
              setAtualizando(true);
              await carregarHistorico();
              setAtualizando(false);
            }}
            tintColor="#B65BC8"
          />
        }
        contentContainerStyle={
          historico.length === 0 ? styles.listaVazia : styles.lista
        }
        ListEmptyComponent={
          <Text style={styles.mensagemVazia}>
            {erro || 'Nenhuma visita concluída ainda. 💜'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8FC',
  },
  centralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8FC',
  },
  lista: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 25,
  },
  listaVazia: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#F0DDF4',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nomeGato: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#743A82',
  },
  status: {
    color: '#43845B',
    backgroundColor: '#E8F6EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    fontSize: 12,
    fontWeight: 'bold',
  },
  detalhe: {
    fontSize: 14,
    color: '#66566B',
    marginBottom: 7,
  },
  divisor: {
    height: 1,
    backgroundColor: '#F0E5F2',
    marginVertical: 10,
  },
  valor: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#A34FB5',
    marginTop: 8,
  },
  mensagemVazia: {
    textAlign: 'center',
    color: '#927B98',
    fontSize: 15,
    padding: 20,
  },
});
