import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Abas, Botao, Cabecalho, Campo, CartaoVisita, Vazio } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { mensagemDeErro } from '@/services/perfilService';
import { Solicitacao, listarSolicitacoes } from '@/services/solicitacaoService';

type Filtro = 'TODAS' | 'PENDENTE' | 'ACEITA' | 'CONCLUIDA';

const ABAS: { id: Filtro; rotulo: string }[] = [
  { id: 'TODAS', rotulo: 'Todas' },
  { id: 'PENDENTE', rotulo: 'Pendentes' },
  { id: 'ACEITA', rotulo: 'Aceitas' },
  { id: 'CONCLUIDA', rotulo: 'Concluídas' },
];

export default function VisitasTutorScreen() {
  const router = useRouter();
  const [visitas, setVisitas] = useState<Solicitacao[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  // Preenchidos pelo botão "Ver visitas" do perfil do gato.
  const { gatoId, nome } = useLocalSearchParams<{ gatoId?: string; nome?: string }>();
  const termo = gatoId ? nome ?? '' : busca;

  function buscar(texto: string) {
    if (gatoId) router.setParams({ gatoId: undefined, nome: undefined });
    setBusca(texto);
  }

  // Recarrega ao voltar para a aba, para refletir o que o cuidador fez.
  useFocusEffect(
    useCallback(() => {
      listarSolicitacoes()
        .then((lista) => {
          setVisitas(lista);
          setErro('');
        })
        .catch((e) => setErro(mensagemDeErro(e)))
        .finally(() => setCarregando(false));
    }, [])
  );

  const lista = useMemo(() => {
    const texto = busca.trim().toLowerCase();
    return visitas.filter(
      (v) =>
        (filtro === 'TODAS' || v.status === filtro) &&
        // pelo id quando vem do perfil, para "Mel" não trazer "Melissa"
        (gatoId ? v.gatoId === Number(gatoId) : (v.Gato?.nome ?? '').toLowerCase().includes(texto))
    );
  }, [visitas, filtro, gatoId, busca]);

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Cabecalho titulo="Minhas visitas" subtitulo="Acompanhe cada etapa do cuidado." />
        <View style={s.lista}>
          <Campo rotulo="Buscar por gato" value={termo} onChangeText={buscar} placeholder="Nome do gato" />
          {termo ? <Botao texto="Ver todos os gatos" tipo="suave" onPress={() => buscar('')} /> : null}
        </View>
        <Abas opcoes={ABAS} valor={filtro} onChange={setFiltro} />
        <View style={s.lista}>
          {carregando ? (
            <ActivityIndicator color={Cores.roxo} />
          ) : erro ? (
            <Text style={s.erro}>{erro}</Text>
          ) : lista.length === 0 ? (
            <Vazio
              titulo="Nenhuma visita por aqui"
              texto={termo ? 'Nada para esse gato.' : filtro === 'TODAS' ? 'Agende a primeira visita.' : 'Nada com esse status.'}
            />
          ) : (
            lista.map((v) => (
              <CartaoVisita
                key={v.id}
                item={v}
                linha2={v.Cuidador ? `Cuidador: ${v.Cuidador.nome}` : 'Aguardando cuidador'}
                onPress={() => router.push(`/visita/${v.id}` as any)}
              />
            ))
          )}
          <Botao texto="Agendar visita" onPress={() => router.push('/visita/agendar' as any)} />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  lista: { paddingHorizontal: 20, marginBottom: 12 },
  erro: { color: Cores.erro, textAlign: 'center', marginVertical: 20 },
});