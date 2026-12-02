
import { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
  ScrollViewInstance,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Gato, listarGatos } from '@/services/gatoService';
import { formatarData } from '@/utils/data';
import { LinkDetalhes } from '@/components/LinkDetalhes';
import { confirmar } from '@/utils/dialogo';
import { parseValor } from '@/utils/validacao';
import {
  listarSolicitacoes,
  criarSolicitacao,
  cancelarSolicitacao,
  atualizarSolicitacao,
  excluirSolicitacao,
  Solicitacao,
  NovaSolicitacao,
} from '@/services/solicitacaoService';

export default function VisitasTutorScreen() {
  const [gatos, setGatos] = useState<Gato[]>([]);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);

  const rolagem = useRef<ScrollViewInstance>(null);
  // Id da solicitação em edição; null = formulário cria uma nova.
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [gatoId, setGatoId] = useState<number | null>(null);
  const [dataVisita, setDataVisita] = useState('');
  const [horario, setHorario] = useState('');
  const [servicos, setServicos] = useState('');
  const [valor, setValor] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [calendarioAberto, setCalendarioAberto] = useState(false);
  const [mesCalendario, setMesCalendario] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  function mensagem(titulo: string, texto: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${texto}`);
    } else {
      Alert.alert(titulo, texto);
    }
  }

  const carregarDados = useCallback(async () => {
    try {
      const [listaGatos, listaSolicitacoes] = await Promise.all([
        listarGatos(),
        listarSolicitacoes(),
      ]);

      setGatos(listaGatos);
      setSolicitacoes(listaSolicitacoes);
    } catch (error) {
      mensagem(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar os dados.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [carregarDados])
  );

  function iniciarEdicao(item: Solicitacao) {
    setEditandoId(item.id);
    setGatoId(item.gatoId);
    setDataVisita(item.dataVisita);
    setHorario(item.horario);
    setServicos(item.servicos);
    setValor(String(item.valor).replace('.', ','));
    setObservacoes(item.observacoes ?? '');
    setCalendarioAberto(false);
    rolagem.current?.scrollTo({ y: 0, animated: true });
  }

  function limparFormulario() {
    setEditandoId(null);
    setGatoId(null);
    setDataVisita('');
    setHorario('');
    setServicos('');
    setValor('');
    setObservacoes('');
    setCalendarioAberto(false);
  }

  function dataParaISO(data: Date) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  function selecionarData(dia: number) {
    const data = new Date(
      mesCalendario.getFullYear(),
      mesCalendario.getMonth(),
      dia
    );

    setDataVisita(dataParaISO(data));
    setCalendarioAberto(false);
  }

  function alterarMes(direcao: number) {
    setMesCalendario((atual) => (
      new Date(
        atual.getFullYear(),
        atual.getMonth() + direcao,
        1
      )
    ));
  }

  async function handleCriar() {
    if (
      !gatoId ||
      !dataVisita.trim() ||
      !horario.trim() ||
      !servicos.trim() ||
      !valor.trim()
    ) {
      mensagem('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }

    const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(dataVisita);
    const horarioValido = /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);
    const valorNumerico = parseValor(valor);

    if (!dataValida) {
      mensagem('Atenção', 'Selecione uma data válida.');
      return;
    }

    const [ano, mes, dia] = dataVisita.split('-').map(Number);
    const data = new Date(ano, mes - 1, dia);

    if (
      data.getFullYear() !== ano ||
      data.getMonth() !== mes - 1 ||
      data.getDate() !== dia
    ) {
      mensagem('Atenção', 'Informe uma data válida.');
      return;
    }

    if (dataVisita < dataParaISO(new Date())) {
      mensagem('Atenção', 'Não é possível solicitar uma visita em uma data passada.');
      return;
    }

    if (!horarioValido) {
      mensagem('Atenção', 'Informe o horário no formato HH:MM.');
      return;
    }

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      mensagem('Atenção', 'Informe um valor maior que zero.');
      return;
    }

    const dados: NovaSolicitacao = {
      gatoId,
      dataVisita,
      horario,
      servicos: servicos.trim(),
      valor: valorNumerico,
      observacoes: observacoes.trim(),
    };

    try {
      setSalvando(true);

      if (editandoId !== null) {
        await atualizarSolicitacao(editandoId, {
          dataVisita,
          horario,
          servicos: dados.servicos,
          valor: valorNumerico,
          observacoes: dados.observacoes,
        });

        mensagem('Sucesso', 'Solicitação atualizada!');
      } else {
        await criarSolicitacao(dados);

        mensagem('Sucesso', 'Sua solicitação foi criada!');
      }

      limparFormulario();
      await carregarDados();
    } catch (error) {
      mensagem(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a solicitação.'
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleCancelar(id: number) {
    const executar = async () => {
      try {
        await cancelarSolicitacao(id);
        mensagem('Sucesso', 'Solicitação cancelada.');
        await carregarDados();
      } catch (error) {
        mensagem(
          'Erro',
          error instanceof Error
            ? error.message
            : 'Não foi possível cancelar.'
        );
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Deseja cancelar esta solicitação?')) {
        executar();
      }

      return;
    }

    Alert.alert('Cancelar solicitação', 'Deseja realmente cancelar?', [
      { text: 'Voltar', style: 'cancel' },
      {
        text: 'Cancelar solicitação',
        style: 'destructive',
        onPress: executar,
      },
    ]);
  }

  async function handleExcluir(id: number) {
    const ok = await confirmar(
      'Excluir solicitação',
      'Deseja realmente excluir esta solicitação?',
      'Excluir'
    );

    if (!ok) {
      return;
    }

    try {
      await excluirSolicitacao(id);

      if (editandoId === id) {
        limparFormulario();
      }

      mensagem('Sucesso', 'Solicitação excluída.');
      await carregarDados();
    } catch (error) {
      mensagem(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir.'
      );
    }
  }

  function statusTexto(status: string) {
    const nomes: Record<string, string> = {
      PENDENTE: 'Pendente',
      ACEITA: 'Aceita',
      CONCLUIDA: 'Concluída',
      CANCELADA: 'Cancelada',
    };

    return nomes[status] || status;
  }

  if (carregando) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6B3AC4" />
      </View>
    );
  }

  return (
    <ScrollView
      ref={rolagem}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Minhas visitas 🐾</Text>
        <Text style={styles.subtitle}>
          Solicite um cuidado especial para seu gatinho.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          {editandoId !== null ? 'Editar solicitação' : 'Nova solicitação'}
        </Text>
        <Text style={styles.description}>
          Preencha os dados para encontrar um cuidador.
        </Text>

        <Text style={styles.label}>
          {editandoId !== null ? 'Gatinho' : 'Escolha seu gatinho *'}
        </Text>

        {editandoId !== null ? (
          <Text style={styles.gatoNome}>
            🐱 {gatos.find((g) => g.id === gatoId)?.nome || 'Gatinho'}
          </Text>
        ) : gatos.length === 0 ? (
          <Text style={styles.emptyText}>
            Você ainda não cadastrou nenhum gato. Cadastre um gatinho na aba Gatos primeiro.
          </Text>
        ) : (
          <View style={styles.gatosContainer}>
            {gatos.map((gato) => (
              <TouchableOpacity
                key={gato.id}
                style={[
                  styles.gatoOption,
                  gatoId === gato.id && styles.gatoSelecionado,
                ]}
                onPress={() => setGatoId(gato.id)}
              >
                <Text style={styles.gatoNome}>🐱 {gato.nome}</Text>
                <Text style={styles.gatoIdade}>{gato.idade} anos</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.label}>Data da visita *</Text>

        <TouchableOpacity
          style={styles.input}
          onPress={() => setCalendarioAberto(!calendarioAberto)}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.dataSelecionada,
              !dataVisita && styles.dataPlaceholder,
            ]}
          >
            {dataVisita
              ? `📅 ${formatarData(dataVisita)}`
              : '📅 Selecionar data'}
          </Text>
        </TouchableOpacity>

        {calendarioAberto && (
          <View style={styles.calendario}>
            <View style={styles.calendarioHeader}>
              <TouchableOpacity onPress={() => alterarMes(-1)}>
                <Text style={styles.setaCalendario}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.mesCalendario}>
                {mesCalendario.toLocaleDateString('pt-BR', {
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>

              <TouchableOpacity onPress={() => alterarMes(1)}>
                <Text style={styles.setaCalendario}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.diasSemana}>
              {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((dia, index) => (
                <Text key={index} style={styles.diaSemana}>
                  {dia}
                </Text>
              ))}
            </View>

            <View style={styles.diasCalendario}>
              {Array.from(
                {
                  length: new Date(
                    mesCalendario.getFullYear(),
                    mesCalendario.getMonth(),
                    1
                  ).getDay(),
                },
                (_, index) => (
                  <View
                    key={`vazio-${index}`}
                    style={styles.diaCelula}
                  />
                )
              )}

              {Array.from(
                {
                  length: new Date(
                    mesCalendario.getFullYear(),
                    mesCalendario.getMonth() + 1,
                    0
                  ).getDate(),
                },
                (_, index) => {
                  const dia = index + 1;

                  const data = dataParaISO(
                    new Date(
                      mesCalendario.getFullYear(),
                      mesCalendario.getMonth(),
                      dia
                    )
                  );

                  const hoje = dataParaISO(new Date());
                  const desabilitado = data < hoje;
                  const selecionado = dataVisita === data;

                  return (
                    <TouchableOpacity
                      key={dia}
                      style={[
                        styles.diaCelula,
                        selecionado && styles.diaSelecionado,
                      ]}
                      disabled={desabilitado}
                      onPress={() => selecionarData(dia)}
                    >
                      <Text
                        style={[
                          styles.diaTexto,
                          desabilitado && styles.diaDesabilitado,
                          selecionado && styles.diaTextoSelecionado,
                        ]}
                      >
                        {dia}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
          </View>
        )}

        <Text style={styles.label}>Horário * (HH:MM)</Text>
        <TextInput
          style={styles.input}
          placeholder="14:00"
          placeholderTextColor="#A99BBE"
          value={horario}
          onChangeText={setHorario}
        />

        <Text style={styles.label}>Serviços desejados *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Alimentação, limpeza e brincadeiras"
          placeholderTextColor="#A99BBE"
          value={servicos}
          onChangeText={setServicos}
        />

        <Text style={styles.label}>Valor oferecido (R$) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 50,00"
          placeholderTextColor="#A99BBE"
          keyboardType="decimal-pad"
          value={valor}
          onChangeText={setValor}
        />

        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Conte algo importante sobre seu gatinho..."
          placeholderTextColor="#A99BBE"
          multiline
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <TouchableOpacity
          style={[
            styles.button,
            (salvando || gatos.length === 0) && styles.buttonDisabled,
          ]}
          onPress={handleCriar}
          disabled={salvando || gatos.length === 0}
        >
          <Text style={styles.buttonText}>
            {salvando
              ? 'Enviando...'
              : editandoId !== null
                ? 'Salvar alterações'
                : 'Criar solicitação'}
          </Text>
        </TouchableOpacity>

        {editandoId !== null ? (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={limparFormulario}
          >
            <Text style={styles.cancelButtonText}>Cancelar edição</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.sectionTitle}>Minhas solicitações</Text>

      {solicitacoes.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            Nenhuma visita por enquanto 🐾
          </Text>
          <Text style={styles.emptyText}>
            Suas solicitações aparecerão aqui.
          </Text>
        </View>
      ) : (
        solicitacoes.map((item) => (
          <View style={styles.visitCard} key={item.id}>
            <View style={styles.visitHeader}>
              <Text style={styles.visitTitle}>
                🐱 {item.Gato?.nome || gatos.find((g) => g.id === item.gatoId)?.nome || 'Gatinho'}
              </Text>

              <Text style={styles.status}>
                {statusTexto(item.status)}
              </Text>
            </View>

            <Text style={styles.visitInfo}>
              📅 {formatarData(item.dataVisita)} às {item.horario}
            </Text>

            <Text style={styles.visitInfo}>✨ {item.servicos}</Text>

            <Text style={styles.visitInfo}>
              💰 R$ {Number(item.valor).toFixed(2).replace('.', ',')}
            </Text>

            {item.observacoes ? (
              <Text style={styles.visitInfo}>
                Observações: {item.observacoes}
              </Text>
            ) : null}

            <LinkDetalhes id={item.id} />

            {item.status === 'PENDENTE' ? (
              <View style={styles.acoesLinha}>
                <TouchableOpacity
                  style={[styles.acaoPequena, styles.editButton]}
                  onPress={() => iniciarEdicao(item)}
                >
                  <Text style={styles.editButtonText}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.acaoPequena, styles.cancelButton]}
                  onPress={() => handleExcluir(item.id)}
                >
                  <Text style={styles.cancelButtonText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {item.status === 'PENDENTE' || item.status === 'ACEITA' ? (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => handleCancelar(item.id)}
              >
                <Text style={styles.cancelButtonText}>
                  Cancelar solicitação
                </Text>
              </TouchableOpacity>
            ) : null}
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
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FCF9FF',
  },
  header: {
    marginBottom: 22,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#310B52',
  },
  subtitle: {
    fontSize: 14,
    color: '#8D7A9E',
    marginTop: 7,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#F0E6FA',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#310B52',
    marginBottom: 8,
  },
  description: {
    color: '#8D7A9E',
    fontSize: 13,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    color: '#49345B',
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FCF9FF',
    borderWidth: 1,
    borderColor: '#E9DFF5',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: '#310B52',
  },
  dataSelecionada: {
    color: '#310B52',
    fontSize: 14,
  },
  dataPlaceholder: {
    color: '#A99BBE',
  },
  calendario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E9DFF5',
  },
  calendarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  mesCalendario: {
    color: '#310B52',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  setaCalendario: {
    color: '#6B3AC4',
    fontSize: 28,
    paddingHorizontal: 10,
  },
  diasSemana: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  diaSemana: {
    width: '14.28%',
    textAlign: 'center',
    color: '#8D7A9E',
    fontWeight: 'bold',
  },
  diasCalendario: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  diaCelula: {
    width: '14.28%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  diaTexto: {
    color: '#310B52',
    fontSize: 14,
  },
  diaDesabilitado: {
    color: '#D5CCDE',
  },
  diaSelecionado: {
    backgroundColor: '#6B3AC4',
  },
  diaTextoSelecionado: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  gatosContainer: {
    gap: 10,
  },
  gatoOption: {
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9DFF5',
    backgroundColor: '#FCF9FF',
  },
  gatoSelecionado: {
    borderColor: '#6B3AC4',
    backgroundColor: '#F1E8FF',
  },
  gatoNome: {
    color: '#310B52',
    fontSize: 14,
    fontWeight: 'bold',
  },
  gatoIdade: {
    color: '#8D7A9E',
    fontSize: 12,
    marginTop: 4,
  },
  button: {
    backgroundColor: '#6B3AC4',
    borderRadius: 25,
    padding: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#310B52',
    fontWeight: 'bold',
    fontSize: 15,
  },
  emptyText: {
    color: '#8D7A9E',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 19,
  },
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#F0E6FA',
  },
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  visitTitle: {
    color: '#310B52',
    fontWeight: 'bold',
    fontSize: 15,
    flex: 1,
  },
  status: {
    color: '#6B3AC4',
    backgroundColor: '#F1E8FF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: 'bold',
  },
  visitInfo: {
    color: '#59476A',
    fontSize: 13,
    marginBottom: 8,
  },
  cancelButton: {
    marginTop: 10,
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#FCE8F1',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#D64B8C',
    fontWeight: 'bold',
    fontSize: 13,
  },
  acoesLinha: {
    flexDirection: 'row',
    gap: 10,
  },
  acaoPequena: {
    flex: 1,
  },
  editButton: {
    marginTop: 10,
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#EDE5FA',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#6B3AC4',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
