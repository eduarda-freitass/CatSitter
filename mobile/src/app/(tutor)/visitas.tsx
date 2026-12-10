import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Abas, Botao, Cabecalho, CartaoVisita, Vazio } from '@/components/ui';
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

  const lista = useMemo(
    () => (filtro === 'TODAS' ? visitas : visitas.filter((v) => v.status === filtro)),
    [visitas, filtro]
  );

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Cabecalho titulo="Minhas visitas" subtitulo="Acompanhe cada etapa do cuidado." />
        <Abas opcoes={ABAS} valor={filtro} onChange={setFiltro} />
        <View style={s.lista}>
          {carregando ? (
            <ActivityIndicator color={Cores.roxo} />
          ) : erro ? (
            <Text style={s.erro}>{erro}</Text>
          ) : lista.length === 0 ? (
            <Vazio
              titulo="Nenhuma visita por aqui"
              texto={filtro === 'TODAS' ? 'Agende a primeira visita.' : 'Nada com esse status.'}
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
  lista: { paddingHorizontal: 20 },
  erro: { color: Cores.erro, textAlign: 'center', marginVertical: 20 },
});