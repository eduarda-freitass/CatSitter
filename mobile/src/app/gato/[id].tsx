import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, Botao, Cabecalho, CartaoVisita } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { Gato, excluirGato, listarGatos } from '@/services/gatoService';
import { mensagemDeErro } from '@/services/perfilService';
import { Solicitacao, listarSolicitacoes } from '@/services/solicitacaoService';
import { avisar, confirmar } from '@/utils/dialogo';

export default function PerfilGatoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const gatoId = Number(id);
  const [gato, setGato] = useState<Gato | null>(null);
  const [visitas, setVisitas] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listarGatos(), listarSolicitacoes()])
        .then(([gatos, solicitacoes]) => {
          setGato(gatos.find((g) => g.id === gatoId) ?? null);
          setVisitas(solicitacoes.filter((v) => v.gatoId === gatoId));
        })
        .catch((e) => avisar('Erro', mensagemDeErro(e)))
        .finally(() => setCarregando(false));
    }, [gatoId])
  );

  async function excluir() {
    if (!gato) return;
    const aviso = visitas.length
      ? ` As visitas dele (${visitas.length}) também serão apagadas.`
      : '';
    const ok = await confirmar('Excluir gato', `Deseja realmente excluir ${gato.nome}?${aviso}`, 'Excluir');
    if (!ok) return;
    try {
      await excluirGato(gato.id);
      router.back();
      avisar('Pronto', 'Gato excluído.');
    } catch (e) {
      avisar('Não foi possível excluir', mensagemDeErro(e));
    }
  }

  if (carregando) {
    return (
      <View style={s.centro}>
        <ActivityIndicator size="large" color={Cores.roxo} />
      </View>
    );
  }
  if (!gato) {
    return (
      <View style={s.centro}>
        <Text style={s.cinza}>Gato não encontrado.</Text>
        <Botao texto="Voltar" tipo="suave" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      <Cabecalho voltar titulo="Perfil do gato" />
      <View style={s.topo}>
        <Avatar tamanho={110} />
        <Text style={s.nome}>{gato.nome}</Text>
        <Text style={s.cinza}>
          {gato.raca} • {gato.idade} {gato.idade === 1 ? 'ano' : 'anos'}
          {gato.peso != null ? ` • ${String(gato.peso).replace('.', ',')} kg` : ''}
        </Text>
      </View>

      <View style={s.corpo}>
        {gato.observacoes ? (
          <View style={s.caixa}>
            <Text style={s.caixaTitulo}>Sobre {gato.nome}</Text>
            <Text style={s.caixaTexto}>{gato.observacoes}</Text>
          </View>
        ) : null}

        <Botao texto="Ver visitas" onPress={() => router.push({ pathname: '/(tutor)/visitas', params: { gatoId: gato.id, nome: gato.nome } })} />
        <Botao
          texto="Editar perfil"
          tipo="suave"
          onPress={() => router.push({ pathname: '/gato/form', params: { id: gato.id } } as any)}
        />
        <Botao texto="Excluir gato" tipo="perigo" onPress={excluir} />

        {visitas.length > 0 ? (
          <>
            <Text style={s.secao}>Visitas de {gato.nome}</Text>
            {visitas.map((v) => (
              <CartaoVisita
                key={v.id}
                item={v}
                onPress={() => router.push(`/visita/${v.id}` as any)}
              />
            ))}
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Cores.fundo, padding: 24 },
  topo: { alignItems: 'center', gap: 6, marginBottom: 16 },
  nome: { fontSize: 24, fontWeight: '700', color: Cores.texto, marginTop: 8 },
  cinza: { fontSize: 14, color: Cores.cinza },
  corpo: { paddingHorizontal: 20 },
  caixa: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Cores.borda,
    marginBottom: 6,
  },
  caixaTitulo: { fontWeight: '700', color: Cores.texto, marginBottom: 6 },
  caixaTexto: { color: Cores.texto, lineHeight: 20 },
  secao: { fontSize: 17, fontWeight: '700', color: Cores.texto, marginTop: 24, marginBottom: 10 },
});