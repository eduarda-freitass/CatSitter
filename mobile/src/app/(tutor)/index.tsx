
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { obterSessao } from '@/services/authService';
import { mensagemDeErro } from '@/services/perfilService';
import { formatarData, hojeISO } from '@/utils/data';
import { LinkDetalhes } from '@/components/LinkDetalhes';
import {
  listarSolicitacoes,
  Solicitacao,
} from '@/services/solicitacaoService';

const CORES = {
  roxo: '#6B3AC4',
  rosa: '#F26FA3',
  fundo: '#F7F3FF',
  branco: '#FFFFFF',
  texto: '#33264A',
  cinza: '#8B819B',
  borda: '#EEE7F7',
  lavanda: '#EDE5FA',
};

export default function TutorHomeScreen() {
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

  const proximasVisitas = aceitas
    .filter((item) => item.dataVisita >= hoje)
    .sort((a, b) => a.dataVisita.localeCompare(b.dataVisita));

  const visitasRecentes = [...concluidas].reverse().slice(0, 3);

  function CartaoResumo({
    titulo,
    quantidade,
    cor,
  }: {
    titulo: string;
    quantidade: number;
    cor: string;
  }) {
    return (
      <View style={styles.cartaoResumo}>
        <Text style={[styles.quantidade, { color: cor }]}>
          {quantidade}
        </Text>
        <Text style={styles.tituloResumo}>{titulo}</Text>
      </View>
    );
  }

  function CartaoVisita({ item }: { item: Solicitacao }) {
    return (
      <View style={styles.cartaoVisita}>
        <View style={styles.linhaVisita}>
          <Text style={styles.nomeVisita}>
            {item.Gato?.nome ?? `Visita #${item.id}`}
          </Text>

          <View
            style={[
              styles.badge,
              item.status === 'PENDENTE'
                ? styles.badgePendente
                : styles.badgeAceita,
            ]}
          >
            <Text
              style={[
                styles.textoBadge,
                item.status === 'PENDENTE'
                  ? styles.textoPendente
                  : styles.textoAceita,
              ]}
            >
              {item.status === 'PENDENTE' ? 'Pendente' : item.status === 'ACEITA' ? 'Aceita' : 'Concluída'}
            </Text>
          </View>
        </View>

        <Text style={styles.detalheVisita}>
          📅 {formatarData(item.dataVisita)}
        </Text>

        <Text style={styles.detalheVisita}>
          🕒 {item.horario}
        </Text>

        <LinkDetalhes id={item.id} />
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

        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {nome.charAt(0).toUpperCase()}
          </Text>
        </View>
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
          <CartaoResumo
            titulo="PENDENTES"
            quantidade={pendentes.length}
            cor={CORES.rosa}
          />
          <CartaoResumo
            titulo="ACEITAS"
            quantidade={aceitas.length}
            cor={CORES.roxo}
          />
          <CartaoResumo
            titulo="CONCLUÍDAS"
            quantidade={concluidas.length}
            cor={CORES.roxo}
          />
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
            <CartaoVisita key={item.id} item={item} />
          ))
        ) : (
          <View style={styles.vazio}>
            <Text style={styles.vazioEmoji}>🐱</Text>
            <Text style={styles.vazioTexto}>
              Você ainda não tem visitas aceitas.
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
            <CartaoVisita key={item.id} item={item} />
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
    color: '#D94B65',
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
    fontSize: 11,
    marginTop: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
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
    marginTop: 35,
    marginBottom: 28,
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
  },
  tituloResumo: {
    color: CORES.cinza,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 5,
  },
  secao: {
    marginTop: 30,
  },
  cartaoVisita: {
    backgroundColor: CORES.branco,
    borderRadius: 17,
    padding: 17,
    marginBottom: 12,
    elevation: 2,
  },
  linhaVisita: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  nomeVisita: {
    color: CORES.texto,
    fontSize: 15,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgePendente: {
    backgroundColor: '#FCE8F0',
  },
  badgeAceita: {
    backgroundColor: CORES.lavanda,
  },
  textoBadge: {
    fontSize: 9,
    fontWeight: '800',
  },
  textoPendente: {
    color: CORES.rosa,
  },
  textoAceita: {
    color: CORES.roxo,
  },
  detalheVisita: {
    color: CORES.cinza,
    fontSize: 13,
    marginTop: 5,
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
