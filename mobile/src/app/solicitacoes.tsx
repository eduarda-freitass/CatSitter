import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Avatar, CartaoVisita, Vazio } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { obterSessao } from '@/services/authService';
import { jaComecou } from '@/utils/data';
import { mensagemDeErro } from '@/services/perfilService';
import { Solicitacao, listarSolicitacoes } from '@/services/solicitacaoService';

// Aba "Explorar" do cuidador: lista as solicitações pendentes.
// Aceitar é feito na tela de detalhes, como no Figma.
export default function ExplorarScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [lista, setLista] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Recarregar ao ganhar foco tira da lista o que deixou de estar disponível.
  useFocusEffect(
    useCallback(() => {
      Promise.all([obterSessao(), listarSolicitacoes()])
        .then(([sessao, dados]) => {
          setNome(sessao?.usuario.nome.split(' ')[0] ?? '');
          setLista(dados.filter((v) => v.status === 'PENDENTE' && !jaComecou(v)));
          setErro('');
        })
        .catch((e) => setErro(mensagemDeErro(e)))
        .finally(() => setCarregando(false));
    }, [])
  );

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <View style={s.topo}>
          <View style={{ flex: 1 }}>
            <Text style={s.titulo}>Olá{nome ? `, ${nome}` : ''}!</Text>
            <Text style={s.subtitulo}>Há novos gatinhos esperando cuidado.</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Abrir meu perfil"
            onPress={() => router.navigate('/(cuidador)/perfil')}
          >
            <Avatar tamanho={48} />
          </TouchableOpacity>
        </View>

        <Text style={s.secao}>Visitas disponíveis</Text>
        {carregando ? (
          <ActivityIndicator color={Cores.roxo} />
        ) : erro ? (
          <Text style={s.erro}>{erro}</Text>
        ) : lista.length === 0 ? (
          <Vazio
            titulo="Nenhuma solicitação disponível"
            texto="Quando um tutor solicitar uma visita, ela aparece aqui."
          />
        ) : (
          lista.map((v) => (
            <CartaoVisita
              key={v.id}
              item={v}
              linha2={v.Gato?.Cliente?.nome}
              onPress={() => router.push(`/visita/${v.id}` as any)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 40 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titulo: { fontSize: 26, fontWeight: '700', color: Cores.texto },
  subtitulo: { fontSize: 14, color: Cores.cinza, marginTop: 4 },
  secao: { fontSize: 18, fontWeight: '700', color: Cores.texto, marginTop: 24, marginBottom: 12 },
  erro: { color: Cores.erro, textAlign: 'center', marginVertical: 20 },
});