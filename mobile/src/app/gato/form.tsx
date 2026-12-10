import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Botao, Cabecalho, Campo } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { atualizarGato, criarGato, listarGatos } from '@/services/gatoService';
import { mensagemDeErro } from '@/services/perfilService';
import { avisar } from '@/utils/dialogo';

// Sem ?id= cadastra um gato novo; com ?id= edita o gato existente.
export default function GatoFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editandoId = id ? Number(id) : null;

  const [nome, setNome] = useState('');
  const [raca, setRaca] = useState('');
  const [idade, setIdade] = useState('');
  const [peso, setPeso] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [carregando, setCarregando] = useState(editandoId !== null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (editandoId === null) return;
    listarGatos()
      .then((lista) => {
        const gato = lista.find((g) => g.id === editandoId);
        if (!gato) return;
        setNome(gato.nome);
        setRaca(gato.raca);
        setIdade(String(gato.idade));
        setPeso(gato.peso !== null ? String(gato.peso).replace('.', ',') : '');
        setObservacoes(gato.observacoes ?? '');
      })
      .catch((e) => avisar('Erro', mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [editandoId]);

  async function salvar() {
    if (!nome.trim() || !idade.trim() || !raca.trim()) {
      avisar('Atenção', 'Preencha o nome, a raça e a idade.');
      return;
    }
    const idadeNum = Number(idade);
    if (!Number.isInteger(idadeNum) || idadeNum < 0) {
      avisar('Atenção', 'Informe uma idade válida em anos.');
      return;
    }
    const pesoNum = peso.trim() ? Number(peso.replace(',', '.')) : null;
    if (pesoNum !== null && (!Number.isFinite(pesoNum) || pesoNum <= 0)) {
      avisar('Atenção', 'Informe um peso válido.');
      return;
    }
    const dados = {
      nome: nome.trim(),
      idade: idadeNum,
      raca: raca.trim(),
      peso: pesoNum,
      observacoes: observacoes.trim() || null,
    };
    try {
      setSalvando(true);
      if (editandoId !== null) {
        await atualizarGato(editandoId, dados);
      } else {
        await criarGato(dados);
      }
      router.back();
      avisar('Pronto', editandoId !== null ? 'Perfil atualizado.' : 'Gato cadastrado.');
    } catch (e) {
      avisar('Erro', mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={s.centro}>
        <ActivityIndicator size="large" color={Cores.roxo} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={s.tela}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.conteudo} keyboardShouldPersistTaps="handled">
        <Cabecalho
          voltar
          titulo={editandoId !== null ? 'Editar perfil' : 'Novo perfil'}
          subtitulo="Conte um pouco sobre seu companheiro."
        />
        <View style={s.form}>
          <Campo rotulo="Nome" value={nome} onChangeText={setNome} placeholder="Nome do gato" />
          <Campo rotulo="Raça" value={raca} onChangeText={setRaca} placeholder="Sem raça definida (SRD)" />
          <Campo rotulo="Idade (anos)" value={idade} onChangeText={setIdade} keyboardType="numeric" placeholder="4" />
          <Campo rotulo="Peso (kg) — opcional" value={peso} onChangeText={setPeso} keyboardType="decimal-pad" placeholder="4,2" />
          <Campo
            rotulo="Observações"
            value={observacoes}
            onChangeText={setObservacoes}
            multiline
            placeholder="Cuidados, remédios, manias..."
          />
          <Botao texto="Salvar perfil" onPress={salvar} carregando={salvando} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  form: { paddingHorizontal: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Cores.fundo },
});