import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Botao, Cabecalho, Campo, Vazio } from '@/components/ui';
import { Calendario } from '@/components/Calendario';
import { Cores } from '@/constants/cores';
import { Gato, listarGatos } from '@/services/gatoService';
import { mensagemDeErro } from '@/services/perfilService';
import {
  atualizarSolicitacao,
  buscarSolicitacao,
  criarSolicitacao,
} from '@/services/solicitacaoService';
import { formatarData, hojeISO, jaComecou } from '@/utils/data';
import { avisar } from '@/utils/dialogo';
import { normalizarHorario, parseValor } from '@/utils/validacao';

// Sem ?id= cria uma solicitação; com ?id= edita uma solicitação pendente.
export default function AgendarVisitaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editandoId = id ? Number(id) : null;

  const [gatos, setGatos] = useState<Gato[]>([]);
  const [gatoId, setGatoId] = useState<number | null>(null);
  const [dataVisita, setDataVisita] = useState('');
  const [horario, setHorario] = useState('');
  const [duracao, setDuracao] = useState(30);
  const [servicos, setServicos] = useState('');
  const [valor, setValor] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [calendario, setCalendario] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setGatos(await listarGatos());
        if (editandoId !== null) {
          const v = await buscarSolicitacao(editandoId);
          setGatoId(v.gatoId);
          setDataVisita(v.dataVisita);
          setHorario(v.horario);
          setDuracao(v.duracao);
          setServicos(v.servicos);
          setValor(String(v.valor).replace('.', ','));
          setObservacoes(v.observacoes ?? '');
        }
      } catch (e) {
        avisar('Erro', mensagemDeErro(e));
      } finally {
        setCarregando(false);
      }
    })();
  }, [editandoId]);

  async function salvar() {
    if (!gatoId || !dataVisita || !horario.trim() || !servicos.trim() || !valor.trim()) {
      avisar('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }
    if (dataVisita < hojeISO()) {
      avisar('Atenção', 'Não é possível solicitar uma visita em uma data passada.');
      return;
    }
    const horarioNormalizado = normalizarHorario(horario);
    if (!horarioNormalizado) {
      avisar('Atenção', 'Informe um horário entre 00:00 e 23:59, como 745 ou 19:30.');
      return;
    }
    if (jaComecou({ dataVisita, horario: horarioNormalizado })) {
      avisar('Atenção', 'Esse horário já passou. Escolha um mais tarde.');
      return;
    }
    const valorNum = parseValor(valor);
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      avisar('Atenção', 'Informe um valor maior que zero.');
      return;
    }
    const corpo = {
      dataVisita,
      horario: horarioNormalizado,
      duracao,
      servicos: servicos.trim(),
      valor: valorNum,
      observacoes: observacoes.trim(),
    };
    try {
      setSalvando(true);
      if (editandoId !== null) {
        await atualizarSolicitacao(editandoId, corpo);
      } else {
        await criarSolicitacao({ ...corpo, gatoId });
      }
      router.back();
      avisar('Pronto', editandoId !== null ? 'Visita atualizada.' : 'Visita solicitada.');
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
          titulo={editandoId !== null ? 'Editar visita' : 'Agendar visita'}
          subtitulo="Escolha o gato, o dia e o que ele precisa."
        />
        <View style={s.form}>
          <Text style={s.rotulo}>Gato</Text>
          {gatos.length === 0 ? (
            <Vazio titulo="Você ainda não tem gatos" texto="Cadastre um gato na aba Gatos antes de agendar." />
          ) : (
            <View style={s.gatos}>
              {gatos.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  // Na edição o gato não muda (a API não permite trocar).
                  disabled={editandoId !== null}
                  style={[s.chip, gatoId === g.id && s.chipAtivo]}
                  onPress={() => setGatoId(g.id)}
                >
                  <Text style={[s.chipTexto, gatoId === g.id && s.chipTextoAtivo]}>{g.nome}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={s.rotulo}>Data</Text>
          <TouchableOpacity style={s.seletor} onPress={() => setCalendario(!calendario)}>
            <Text style={dataVisita ? s.seletorTexto : s.seletorVazio}>
              {dataVisita ? formatarData(dataVisita) : 'Selecionar data'}
            </Text>
          </TouchableOpacity>
          {calendario ? (
            <Calendario
              valor={dataVisita}
              onSelecionar={(d) => {
                setDataVisita(d);
                setCalendario(false);
              }}
            />
          ) : null}

          <Campo
            rotulo="Horário (HH:MM)"
            value={horario}
            onChangeText={setHorario}
            onBlur={() => setHorario(normalizarHorario(horario) ?? horario)}
            keyboardType="number-pad"
            maxLength={5}
            placeholder="18:00"
          />
          <Text style={s.rotulo}>Duração</Text>
          <View style={s.gatos}>
            {[30, 45, 60].map((minutos) => (
              <TouchableOpacity
                key={minutos}
                style={[s.chip, duracao === minutos && s.chipAtivo]}
                onPress={() => setDuracao(minutos)}
              >
                <Text style={[s.chipTexto, duracao === minutos && s.chipTextoAtivo]}>{minutos} min</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Campo rotulo="Serviços" value={servicos} onChangeText={setServicos} placeholder="Alimentação e limpeza da caixa" />
          <Campo rotulo="Valor oferecido (R$)" value={valor} onChangeText={setValor} keyboardType="decimal-pad" placeholder="50,00" />
          <Campo rotulo="Observações" value={observacoes} onChangeText={setObservacoes} multiline placeholder="Cuidados importantes..." />

          <Botao
            texto={editandoId !== null ? 'Salvar alterações' : 'Solicitar visita'}
            onPress={salvar}
            carregando={salvando}
            desabilitado={gatos.length === 0}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Cores.fundo },
  form: { paddingHorizontal: 20 },
  rotulo: { fontSize: 13, color: Cores.cinza, marginBottom: 6 },
  gatos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
  },
  chipAtivo: { backgroundColor: Cores.roxo, borderColor: Cores.roxo },
  chipTexto: { color: Cores.texto, fontWeight: '600' },
  chipTextoAtivo: { color: Cores.branco },
  seletor: {
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  seletorTexto: { color: Cores.texto, fontSize: 15 },
  seletorVazio: { color: '#776C8F', fontSize: 15 },
});