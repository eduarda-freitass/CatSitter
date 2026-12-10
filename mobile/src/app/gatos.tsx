import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Cabecalho, Campo, Vazio } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { Gato, listarGatos } from '@/services/gatoService';
import { mensagemDeErro } from '@/services/perfilService';

export default function GatosScreen() {
  const router = useRouter();
  const [gatos, setGatos] = useState<Gato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');

  // Só refaz o filtro quando a lista ou o texto mudam.
  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return gatos.filter(({ nome }) => nome.toLowerCase().includes(termo));
  }, [gatos, busca]);

  useFocusEffect(
    useCallback(() => {
      listarGatos()
        .then((lista) => {
          setGatos(lista);
          setErro('');
        })
        .catch((e) => setErro(mensagemDeErro(e)))
        .finally(() => setCarregando(false));
    }, [])
  );

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Cabecalho
          titulo="Meus gatos"
          subtitulo="Perfis prontos para reutilizar em cada agendamento."
        />
        <View style={s.lista}>
          {gatos.length > 0 ? (
            <Campo rotulo="Buscar por nome" value={busca} onChangeText={setBusca} placeholder="Ex.: Mel" />
          ) : null}
          {carregando ? (
            <ActivityIndicator color={Cores.roxo} />
          ) : erro ? (
            <Text style={s.erro}>{erro}</Text>
          ) : gatos.length === 0 ? (
            <Vazio titulo="Nenhum gato cadastrado" texto="Adicione seu primeiro companheiro." />
          ) : filtrados.length === 0 ? (
            <Vazio titulo="Nenhum gato encontrado" texto="Confira o nome digitado." />
          ) : (
            filtrados.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={s.cartao}
                activeOpacity={0.85}
                onPress={() => router.push(`/gato/${g.id}` as any)}
              >
                <Avatar tamanho={64} />
                <View style={{ flex: 1 }}>
                  <Text style={s.nome}>{g.nome}</Text>
                  <Text style={s.cinza}>
                    {g.raca} • {g.idade} {g.idade === 1 ? 'ano' : 'anos'}
                  </Text>
                  {g.observacoes ? (
                    <Text style={s.obs} numberOfLines={1}>
                      {g.observacoes}
                    </Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={20} color={Cores.roxo} />
              </TouchableOpacity>
            ))
          )}
          <TouchableOpacity
            style={s.adicionar}
            onPress={() => router.push('/gato/form' as any)}
          >
            <Ionicons name="add" size={20} color={Cores.roxo} />
            <Text style={s.adicionarTexto}>Adicionar gato</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  lista: { paddingHorizontal: 20 },
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Cores.borda,
  },
  nome: { fontSize: 18, fontWeight: '700', color: Cores.texto },
  cinza: { fontSize: 13, color: Cores.cinza, marginTop: 2 },
  obs: { fontSize: 13, color: Cores.roxo, marginTop: 2 },
  adicionar: {
    flexDirection: 'row',
    gap: 6,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: Cores.roxo,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  adicionarTexto: { color: Cores.roxo, fontWeight: '700' },
  erro: { color: Cores.erro, textAlign: 'center', marginVertical: 20 },
});