
import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest } from '@/services/api';

interface Gato {
  id: number;
  nome: string;
  idade: number;
  raca: string;
  peso: number | null;
  observacoes: string | null;
  clienteId: number;
}

export default function GatosScreen() {
  const router = useRouter();

  const [gatos, setGatos] = useState<Gato[]>([]);
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [raca, setRaca] = useState('');
  const [peso, setPeso] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  function mostrarMensagem(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }

    Alert.alert(titulo, mensagem);
  }

  const carregarGatos = useCallback(async () => {
    try {
      const resposta = await apiRequest('/gatos');
      setGatos(resposta);
    } catch (erro) {
      mostrarMensagem(
        'Erro',
        erro instanceof Error ? erro.message : 'Não foi possível carregar os gatos.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarGatos();
  }, [carregarGatos]);

  function limparFormulario() {
    setNome('');
    setIdade('');
    setRaca('');
    setPeso('');
    setObservacoes('');
    setEditandoId(null);
  }

  function prepararEdicao(gato: Gato) {
    setEditandoId(gato.id);
    setNome(gato.nome);
    setIdade(String(gato.idade));
    setRaca(gato.raca);
    setPeso(gato.peso !== null ? String(gato.peso).replace('.', ',') : '');
    setObservacoes(gato.observacoes || '');
  }

  async function salvarGato() {
    console.log('BOTÃO DE CADASTRO CLICADO');
    if (!nome.trim() || !idade.trim() || !raca.trim()) {
      mostrarMensagem('Atenção', 'Preencha o nome, a idade e a raça.');
      return;
    }

    const idadeNumerica = Number(idade);

    if (!Number.isInteger(idadeNumerica) || idadeNumerica < 0) {
      mostrarMensagem('Atenção', 'Informe uma idade válida em anos.');
      return;
    }

    const pesoNumerico = peso.trim()
      ? Number(peso.replace(',', '.'))
      : null;

    if (
      pesoNumerico !== null &&
      (!Number.isFinite(pesoNumerico) || pesoNumerico <= 0)
    ) {
      mostrarMensagem('Atenção', 'Informe um peso válido.');
      return;
    }

    const dados = {
      nome: nome.trim(),
      idade: idadeNumerica,
      raca: raca.trim(),
      peso: pesoNumerico,
      observacoes: observacoes.trim() || null,
    };

    try {
      setSalvando(true);

      if (editandoId !== null) {
        await apiRequest(`/gatos/${editandoId}`, {
          method: 'PUT',
          body: JSON.stringify(dados),
        });

        mostrarMensagem('Sucesso', 'Informações atualizadas!');
      } else {
        await apiRequest('/gatos', {
          method: 'POST',
          body: JSON.stringify(dados),
        });

        mostrarMensagem('Sucesso', 'Gatinho cadastrado com sucesso!');
      }

      limparFormulario();
      await carregarGatos();
    } catch (erro) {
      mostrarMensagem(
        'Erro',
        erro instanceof Error ? erro.message : 'Não foi possível salvar.'
      );
    } finally {
      setSalvando(false);
    }
  }

  async function executarExclusao(id: number) {
    try {
      await apiRequest(`/gatos/${id}`, {
        method: 'DELETE',
      });

      setGatos((atuais) => atuais.filter((gato) => gato.id !== id));

      if (editandoId === id) {
        limparFormulario();
      }

      mostrarMensagem('Sucesso', 'Gatinho removido com sucesso!');
    } catch (erro) {
      mostrarMensagem(
        'Erro',
        erro instanceof Error ? erro.message : 'Não foi possível excluir.'
      );
    }
  }

  function confirmarExclusao(gato: Gato) {
    if (Platform.OS === 'web') {
      const confirmou = window.confirm(
        `Deseja realmente excluir ${gato.nome}?`
      );

      if (confirmou) {
        executarExclusao(gato.id);
      }

      return;
    }

    Alert.alert(
      'Excluir gatinho',
      `Deseja realmente excluir ${gato.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => executarExclusao(gato.id),
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>‹ Voltar ao perfil</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Meus gatinhos</Text>
      <Text style={styles.subtitle}>
        Cadastre seus companheiros e mantenha as informações deles organizadas.
      </Text>

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>
          {editandoId !== null ? 'Editar gatinho' : 'Cadastrar gatinho'}
        </Text>

        <Text style={styles.label}>Nome *</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome do gatinho"
          placeholderTextColor="#A69BAF"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={styles.label}>Idade em anos *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 2"
          placeholderTextColor="#A69BAF"
          keyboardType="numeric"
          value={idade}
          onChangeText={setIdade}
        />

        <Text style={styles.label}>Raça *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Siamês"
          placeholderTextColor="#A69BAF"
          value={raca}
          onChangeText={setRaca}
        />

        <Text style={styles.label}>Peso em kg</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 4,5"
          placeholderTextColor="#A69BAF"
          keyboardType="decimal-pad"
          value={peso}
          onChangeText={setPeso}
        />

        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Cuidados especiais, alimentação..."
          placeholderTextColor="#A69BAF"
          multiline
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={salvarGato}
          disabled={salvando}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>
            {salvando
              ? 'Salvando...'
              : editandoId !== null
                ? 'Salvar alterações'
                : 'Cadastrar gatinho'}
          </Text>
        </TouchableOpacity>

        {editandoId !== null && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={limparFormulario}
          >
            <Text style={styles.cancelButtonText}>Cancelar edição</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.sectionTitle}>Gatos cadastrados</Text>

      {carregando ? (
        <ActivityIndicator size="large" color="#673AB7" />
      ) : gatos.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Nenhum gatinho por aqui ainda</Text>
          <Text style={styles.emptyText}>
            Cadastre seu primeiro gatinho no formulário acima.
          </Text>
        </View>
      ) : (
        gatos.map((gato) => (
          <View style={styles.catCard} key={gato.id}>
            <View style={styles.catAvatar}>
              <Text style={styles.catEmoji}>🐱</Text>
            </View>

            <View style={styles.catInfo}>
              <Text style={styles.catName}>{gato.nome}</Text>
              <Text style={styles.catDetail}>
                {gato.raca} • {gato.idade} {gato.idade === 1 ? 'ano' : 'anos'}
              </Text>

              {gato.peso !== null && (
                <Text style={styles.catDetail}>Peso: {gato.peso} kg</Text>
              )}

              {!!gato.observacoes && (
                <Text style={styles.catObservation}>{gato.observacoes}</Text>
              )}

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editCatButton}
                  onPress={() => prepararEdicao(gato)}
                >
                  <Text style={styles.editCatText}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteCatButton}
                  onPress={() => confirmarExclusao(gato)}
                >
                  <Text style={styles.deleteCatText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCF9FF',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },
  backText: {
    color: '#673AB7',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 22,
  },
  title: {
    fontSize: 25,
    color: '#310B52',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
    color: '#887D91',
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 25,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 17,
    color: '#310B52',
    fontWeight: '600',
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    color: '#49345B',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#EEE7F2',
    backgroundColor: '#FCF9FF',
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#310B52',
  },
  textArea: {
    height: 85,
    paddingTop: 13,
    textAlignVertical: 'top',
  },
  saveButton: {
    height: 50,
    backgroundColor: '#673AB7',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 13,
    marginTop: 5,
  },
  cancelButtonText: {
    color: '#887D91',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#310B52',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyText: {
    color: '#887D91',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  catCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 14,
  },
  catAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F1E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catEmoji: {
    fontSize: 27,
  },
  catInfo: {
    flex: 1,
  },
  catName: {
    fontSize: 15,
    color: '#310B52',
    fontWeight: '600',
  },
  catDetail: {
    fontSize: 12,
    color: '#887D91',
    marginTop: 4,
  },
  catObservation: {
    fontSize: 12,
    color: '#49345B',
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 13,
  },
  editCatButton: {
    backgroundColor: '#F1E8FF',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  editCatText: {
    color: '#673AB7',
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteCatButton: {
    backgroundColor: '#FCE8F1',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  deleteCatText: {
    color: '#D64B8C',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
