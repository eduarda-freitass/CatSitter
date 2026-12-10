import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Abas, AvisoConclusao, Botao, Cabecalho, CartaoVisita, Vazio } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { mensagemDeErro } from '@/services/perfilService';
import {
  Solicitacao,
  concluirSolicitacao,
  listarSolicitacoes,
} from '@/services/solicitacaoService';
import { esperaParaConcluir } from '@/utils/data';
import { avisar, confirmar } from '@/utils/dialogo';

type Aba = 'ACEITA' | 'CONCLUIDA';

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'ACEITA', rotulo: 'Aceitas' },
  { id: 'CONCLUIDA', rotulo: 'Concluídas' },
];

// Aba "Visitas" do cuidador.
export default function AtendimentosScreen() {
  const router = useRouter();
  const [todas, setTodas] = useState<Solicitacao[]>([]);
  const [aba, setAba] = useState<Aba>('ACEITA');
  const [carregando, setCarregando] = useState(true);
  const [concluindo, setConcluindo] = useState<number | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      setTodas(await listarSolicitacoes());
      setErro('');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  async function concluir(v: Solicitacao) {
    if (!(await confirmar('Concluir visita', 'Marcar esta visita como concluída?', 'Concluir'))) return;
    try {
      setConcluindo(v.id);
      await concluirSolicitacao(v.id);
      await carregar(); // atualiza as duas abas
      avisar('Pronto', 'Visita concluída!');
    } catch (e) {
      avisar('Não foi possível concluir', mensagemDeErro(e));
    } finally {
      setConcluindo(null);
    }
  }

  const lista = todas.filter((v) => v.status === aba);

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Cabecalho titulo="Minhas visitas" subtitulo="Acompanhe seus próximos cuidados." />
        <Abas opcoes={ABAS} valor={aba} onChange={setAba} />
        <View style={s.lista}>
          {carregando ? (
            <ActivityIndicator color={Cores.roxo} />
          ) : erro ? (
            <Text style={s.erro}>{erro}</Text>
          ) : lista.length === 0 ? (
            <Vazio
              titulo={aba === 'ACEITA' ? 'Nenhuma visita aceita' : 'Nenhuma visita concluída'}
              texto={aba === 'ACEITA' ? 'Aceite uma visita na aba Explorar.' : undefined}
            />
          ) : (
            lista.map((v) => (
              <CartaoVisita
                key={v.id}
                item={v}
                linha2={v.Gato?.Cliente?.nome}
                onPress={() => router.push(`/visita/${v.id}` as any)}
              >
                {aba !== 'ACEITA' ? null : esperaParaConcluir(v) ? (
                  <AvisoConclusao quando={esperaParaConcluir(v)!} />
                ) : (
                  <Botao
                    texto="Concluir visita"
                    carregando={concluindo === v.id}
                    onPress={() => concluir(v)}
                  />
                )}
              </CartaoVisita>
            ))
          )}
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