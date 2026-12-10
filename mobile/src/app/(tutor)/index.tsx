
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { obterSessao } from '@/services/authService';
import { mensagemDeErro } from '@/services/perfilService';
import { dinheiro, hojeISO } from '@/utils/data';
import { CartaoVisita } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import {
  listarSolicitacoes,
  Solicitacao,
} from '@/services/solicitacaoService';

const CORES = {
  roxo: '#6B3AC4',
  rosa: '#B8336A',
  fundo: '#F7F3FF',
  branco: '#FFFFFF',
  texto: '#33264A',
  cinza: '#6B6280',
  borda: '#EEE7F7',
  lavanda: '#EDE5FA',
};

export default function TutorHomeScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('Tutor');
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Recarrega sempre que a aba ganha foco, para refletir mudanças do cuidador.
  useFocusEffect(
    useCallback(() => {
      async function carregarDados() {
        try {
          const sessao = await obterSessao();

          if (sessao?.usuario?.nome) {
            setNome(sessao.usuario.nome.split(' ')[0]);
          }

          const dados = await listarSolicitacoes();
          setSolicitacoes(dados);
          setErro('');
        } catch (e) {
          setErro(mensagemDeErro(e));
        } finally {
          setCarregando(false);
        }
      }

      carregarDados();
    }, [])
  );

  const pendentes = solicitacoes.filter(
    (item) => item.status === 'PENDENTE'
  );

  const aceitas = solicitacoes.filter(
    (item) => item.status === 'ACEITA'
  );

  const concluidas = solicitacoes.filter(
    (item) => item.status === 'CONCLUIDA'
  );

  const hoje = hojeISO();

  const somarValores = (lista: Solicitacao[]) =>
    lista.reduce((total, { valor }) => total + Number(valor), 0);

  const proximasVisitas = [...pendentes, ...aceitas]
    .filter((item) => item.dataVisita >= hoje)
    .sort((a, b) => a.dataVisita.localeCompare(b.dataVisita));

  const visitasRecentes = [...concluidas]
    .sort((a, b) => b.dataVisita.localeCompare(a.dataVisita))
    .slice(0, 3);

  function CartaoResumo({
    titulo,
    quantidade,
    icone,
    destaque,
  }: {
    titulo: string;
    quantidade: number;
    icone: 'time-outline' | 'checkmark-circle-outline' | 'checkmark-done-circle-outline';
    destaque?: boolean;
  }) {
    return (
      <View style={[styles.cartaoResumo, destaque && styles.cartaoDestaque]}>
        <Ionicons name={icone} size={20} color={destaque ? CORES.branco : CORES.roxo} />
        <Text style={[styles.quantidade, destaque && styles.textoDestaque]}>{quantidade}</Text>
        <Text style={[styles.tituloResumo, destaque && styles.textoDestaque]}>{titulo}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.cabecalho}>
        <View>
          <Text style={styles.logo}>
            Cat<Text style={styles.logoRosa}>Sitter</Text>
          </Text>
          <Text style={styles.subtituloLogo}>
            Cuidado e carinho para seu gatinho
          </Text>
        </View>

        <TouchableOpacity
          style={styles.avatar}
          accessibilityRole="button"
          accessibilityLabel="Abrir meu perfil"
          onPress={() => router.navigate('/(tutor)/perfil')}
        >
          <Text style={styles.avatarTexto}>
            {nome.charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.boasVindas}>
        <Text style={styles.titulo}>
          Olá, {nome}! 🐾
        </Text>
        <Text style={styles.subtitulo}>
          Que bom ter você por aqui.
        </Text>
      </View>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <Text style={styles.tituloSecao}>
        Resumo das visitas
      </Text>

      {carregando ? (
        <ActivityIndicator color={CORES.roxo} />
      ) : (
        <View style={styles.resumo}>
          <CartaoResumo titulo="PENDENTES" quantidade={pendentes.length} icone="time-outline" destaque />
          <CartaoResumo titulo="ACEITAS" quantidade={aceitas.length} icone="checkmark-circle-outline" />
          <CartaoResumo titulo="CONCLUÍDAS" quantidade={concluidas.length} icone="checkmark-done-circle-outline" />
        </View>
      )}

      {!carregando && (
        <View style={styles.totais} accessible>
          <Text style={styles.totalRotulo}>Total em visitas concluídas</Text>
          <Text style={styles.totalValor}>{dinheiro(somarValores(concluidas))}</Text>
          <Text style={styles.totalRotulo}>
            {concluidas.length === 0
              ? 'Nenhuma visita concluída ainda'
              : `${concluidas.length} ${concluidas.length === 1 ? 'visita' : 'visitas'} desde o início`}
          </Text>
        </View>
      )}

      <View style={styles.secao}>
        <Text style={styles.tituloSecao}>
          Próximas visitas
        </Text>

        {carregando ? (
          <ActivityIndicator color={CORES.roxo} />
        ) : proximasVisitas.length > 0 ? (
          proximasVisitas.map((item) => (
            <CartaoVisita
              key={item.id}
              item={item}
              linha2={item.Cuidador ? `Cuidador: ${item.Cuidador.nome}` : 'Aguardando cuidador'}
              onPress={() => router.push(`/visita/${item.id}` as any)}
            />
          ))
        ) : (
          <View style={styles.vazio}>
            <Text style={styles.vazioEmoji}>🐱</Text>
            <Text style={styles.vazioTexto}>
              Você não tem próximas visitas.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.secao}>
        <Text style={styles.tituloSecao}>
          Visitas recentes
        </Text>

        {!carregando && visitasRecentes.length > 0 ? (
          visitasRecentes.map((item) => (
            <CartaoVisita
              key={item.id}
              item={item}
              linha2={item.Cuidador ? `Cuidador: ${item.Cuidador.nome}` : 'Aguardando cuidador'}
              onPress={() => router.push(`/visita/${item.id}` as any)}
            />
          ))
        ) : (
          !carregando && (
            <Text style={styles.textoVazio}>
              Suas visitas concluídas aparecerão aqui.
            </Text>
          )
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  erro: {
    color: '#B42F4A',
    backgroundColor: '#FDECEF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 35,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 25,
    fontWeight: '800',
    color: CORES.texto,
  },
  logoRosa: {
    color: CORES.rosa,
  },
  subtituloLogo: {
    color: CORES.cinza,
    fontSize: 12,
    marginTop: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: CORES.lavanda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: {
    color: CORES.roxo,
    fontSize: 19,
    fontWeight: '700',
  },
  boasVindas: {
    marginTop: 24,
    marginBottom: 24,
  },
  titulo: {
    fontSize: 25,
    fontWeight: '800',
    color: CORES.texto,
  },
  subtitulo: {
    color: CORES.cinza,
    fontSize: 14,
    marginTop: 6,
  },
  tituloSecao: {
    fontSize: 17,
    fontWeight: '700',
    color: CORES.texto,
    marginBottom: 14,
  },
  resumo: {
    flexDirection: 'row',
    gap: 10,
  },
  cartaoResumo: {
    flex: 1,
    backgroundColor: CORES.branco,
    borderRadius: 17,
    paddingVertical: 18,
    alignItems: 'center',
    elevation: 2,
  },
  quantidade: {
    fontSize: 27,
    fontWeight: '800',
    color: CORES.texto,
  },
  cartaoDestaque: {
    backgroundColor: CORES.rosa,
  },
  textoDestaque: {
    color: CORES.branco,
  },
  tituloResumo: {
    color: CORES.cinza,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 5,
  },
  totais: {
    marginTop: 12,
    backgroundColor: CORES.branco,
    borderRadius: 17,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  totalRotulo: {
    color: CORES.cinza,
    fontSize: 13,
  },
  totalValor: {
    color: CORES.roxo,
    fontSize: 28,
    fontWeight: '800',
  },
  secao: {
    marginTop: 30,
  },
  vazio: {
    backgroundColor: CORES.branco,
    borderRadius: 17,
    padding: 25,
    alignItems: 'center',
  },
  vazioEmoji: {
    fontSize: 30,
    marginBottom: 8,
  },
  vazioTexto: {
    color: CORES.cinza,
    fontSize: 13,
    textAlign: 'center',
  },
  textoVazio: {
    color: CORES.cinza,
    fontSize: 13,
  },
});
