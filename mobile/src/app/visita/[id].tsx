import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, Botao, Cabecalho, Selo, AvisoConclusao } from '@/components/ui';
import { Cores } from '@/constants/cores';
import { obterSessao } from '@/services/authService';
import { mensagemDeErro } from '@/services/perfilService';
import {
  Solicitacao,
  aceitarSolicitacao,
  buscarSolicitacao,
  cancelarSolicitacao,
  concluirSolicitacao,
  excluirSolicitacao,
} from '@/services/solicitacaoService';
import { dataCurta, dinheiro, formatarData, esperaParaConcluir, jaComecou } from '@/utils/data';
import { formatarTelefone } from '@/utils/validacao';
import { avisar, confirmar } from '@/utils/dialogo';

function Linha({ rotulo, valor }: { rotulo: string; valor?: string | number | null }) {
  if (valor === undefined || valor === null || valor === '') return null;
  return (
    <View style={s.linha}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <Text style={s.valor}>{valor}</Text>
    </View>
  );
}

// Só mostra mudanças de estado que o backend realmente guarda (sem datas inventadas).
function etapasDa(v: Solicitacao) {
  if (v.status === 'CANCELADA') {
    return [
      { rotulo: 'Solicitação enviada', feito: true },
      { rotulo: 'Visita cancelada', feito: true },
    ];
  }
  return [
    { rotulo: 'Solicitação enviada', feito: true },
    { rotulo: 'Aceita por um cuidador', feito: v.status === 'ACEITA' || v.status === 'CONCLUIDA' },
    { rotulo: 'Visita concluída', feito: v.status === 'CONCLUIDA' },
  ];
}

export default function DetalheVisitaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [visita, setVisita] = useState<Solicitacao | null>(null);
  const [tipo, setTipo] = useState<'cliente' | 'cuidador' | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [agindo, setAgindo] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const [sessao, dados] = await Promise.all([obterSessao(), buscarSolicitacao(Number(id))]);
      setTipo(sessao?.usuario.tipo ?? null);
      setVisita(dados);
      setErro('');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  // Pede confirmação, chama a API e recarrega. Erros (como o 409 de conflito
  // de horário) aparecem em um aviso e o status local não muda.
  async function executar(
    titulo: string,
    pergunta: string,
    botao: string,
    acao: () => Promise<unknown>,
    sucesso: string,
    sair = false
  ) {
    if (!(await confirmar(titulo, pergunta, botao))) return;
    try {
      setAgindo(true);
      await acao();
      avisar('Pronto', sucesso);
      if (sair) {
        router.back();
      } else {
        await carregar();
      }
    } catch (e) {
      avisar('Não foi possível concluir', mensagemDeErro(e));
    } finally {
      setAgindo(false);
    }
  }

  if (carregando) {
    return (
      <View style={s.centro}>
        <ActivityIndicator size="large" color={Cores.roxo} />
      </View>
    );
  }
  if (erro || !visita) {
    return (
      <View style={s.centro}>
        <Text style={s.erro}>{erro || 'Visita não encontrada.'}</Text>
        <Botao texto="Tentar novamente" onPress={carregar} />
        <Botao texto="Voltar" tipo="suave" onPress={() => router.back()} />
      </View>
    );
  }

  const gato = visita.Gato;
  const tutor = gato?.Cliente;
  const cuidador = visita.Cuidador;
  const ehCuidador = tipo === 'cuidador';
  const titulo = ehCuidador
    ? visita.status === 'PENDENTE'
      ? `Solicitação de ${tutor?.nome?.split(' ')[0] ?? 'tutor'}`
      : 'Detalhes da visita'
    : 'Detalhes da visita';
  const subtitulo = ehCuidador && visita.status === 'PENDENTE'
    ? 'Veja tudo antes de aceitar.'
    : `Solicitação #${visita.id}`;

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      <Cabecalho voltar titulo={titulo} subtitulo={subtitulo} />
      <View style={s.corpo}>
        {/* Resumo */}
        <View style={s.cartao}>
          <View style={s.topo}>
            <Avatar tamanho={56} />
            <View style={{ flex: 1 }}>
              <View style={s.linhaNome}>
                <Text style={s.nome}>{gato?.nome ?? 'Gato'}</Text>
                <Selo status={visita.status} />
              </View>
              {tutor ? <Text style={s.cinza}>{tutor.nome}</Text> : null}
              <Text style={s.destaque}>
                {dataCurta(visita.dataVisita)} • {visita.horario}
              </Text>
            </View>
          </View>
        </View>

        {/* Gato */}
        <View style={s.cartao}>
          <Text style={s.secao}>Sobre {gato?.nome ?? 'o gato'}</Text>
          <Linha rotulo="Raça" valor={gato?.raca} />
          <Linha rotulo="Idade" valor={gato ? `${gato.idade} ${gato.idade === 1 ? 'ano' : 'anos'}` : null} />
          <Linha rotulo="Peso" valor={gato?.peso != null ? `${String(gato.peso).replace('.', ',')} kg` : null} />
          <Linha rotulo="Cuidados" valor={gato?.observacoes} />
        </View>

        {/* Visita */}
        <View style={s.cartao}>
          <Text style={s.secao}>Visita</Text>
          <Linha rotulo="Data" valor={formatarData(visita.dataVisita)} />
          <Linha rotulo="Horário" valor={visita.horario} />
          <Linha rotulo="Duração" valor={`${visita.duracao} min`} />
          <Linha rotulo="Serviços" valor={visita.servicos} />
          <Linha rotulo="Valor" valor={dinheiro(visita.valor)} />
          <Linha rotulo="Observações" valor={visita.observacoes} />
        </View>

        {/* Pessoa da outra ponta */}
        <View style={[s.cartao, s.cartaoRosa]}>
          {ehCuidador ? (
            <>
              <Text style={s.secao}>Tutor</Text>
              <Linha rotulo="Nome" valor={tutor?.nome} />
              {tutor?.telefone ? (
                <Linha rotulo="Telefone" valor={formatarTelefone(tutor.telefone)} />
              ) : (
                <Text style={s.cinza}>O telefone aparece depois que você aceitar a visita.</Text>
              )}
            </>
          ) : (
            <>
              <Text style={s.secao}>Cuidador</Text>
              {cuidador ? (
                <>
                  <Linha rotulo="Nome" valor={cuidador.nome} />
                  <Linha rotulo="Telefone" valor={formatarTelefone(cuidador.telefone)} />
                  <Linha rotulo="Experiência" valor={cuidador.experiencia} />
                </>
              ) : (
                <Text style={s.cinza}>Nenhum cuidador aceitou esta visita ainda.</Text>
              )}
            </>
          )}
        </View>

        {/* Linha do tempo (só o tutor) */}
        {!ehCuidador ? (
          <View style={s.cartao}>
            <Text style={s.secao}>Acompanhamento</Text>
            {etapasDa(visita).map((e) => (
              <View key={e.rotulo} style={s.etapa}>
                <View style={[s.bolinha, e.feito && s.bolinhaFeita]} />
                <Text style={[s.etapaTexto, !e.feito && { color: Cores.cinza }]}>{e.rotulo}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Ações conforme perfil e status */}
        {ehCuidador && visita.status === 'PENDENTE' && jaComecou(visita) ? (
          <Text style={s.cinza}>O horário desta visita já passou.</Text>
        ) : null}
        {ehCuidador && visita.status === 'PENDENTE' && !jaComecou(visita) ? (
          <Botao
            texto="Aceitar visita"
            carregando={agindo}
            onPress={() =>
              executar('Aceitar visita', 'Deseja aceitar este atendimento?', 'Aceitar',
                () => aceitarSolicitacao(visita.id), 'Visita aceita!')
            }
          />
        ) : null}
        {ehCuidador && visita.status === 'ACEITA' ? (
          <>
            {esperaParaConcluir(visita) ? (
              <AvisoConclusao quando={esperaParaConcluir(visita)!} />
            ) : (
              <Botao
                texto="Concluir visita"
                carregando={agindo}
                onPress={() =>
                  executar('Concluir visita', 'Marcar esta visita como concluída?', 'Concluir',
                    () => concluirSolicitacao(visita.id), 'Visita concluída!')
                }
              />
            )}
            <Botao
              texto="Cancelar visita"
              tipo="perigo"
              desabilitado={agindo}
              onPress={() =>
                executar('Cancelar visita', 'A visita será cancelada para o tutor também.', 'Cancelar visita',
                  () => cancelarSolicitacao(visita.id), 'Visita cancelada.')
              }
            />
          </>
        ) : null}
        {!ehCuidador && visita.status === 'PENDENTE' ? (
          <>
            <Botao
              texto="Editar solicitação"
              tipo="suave"
              onPress={() => router.push({ pathname: '/visita/agendar', params: { id: visita.id } } as any)}
            />
            <Botao
              texto="Cancelar solicitação"
              tipo="perigo"
              desabilitado={agindo}
              onPress={() =>
                executar('Cancelar solicitação', 'Deseja realmente cancelar?', 'Cancelar solicitação',
                  () => cancelarSolicitacao(visita.id), 'Solicitação cancelada.')
              }
            />
            <Botao
              texto="Excluir solicitação"
              tipo="perigo"
              desabilitado={agindo}
              onPress={() =>
                executar('Excluir solicitação', 'Deseja realmente excluir?', 'Excluir',
                  () => excluirSolicitacao(visita.id), 'Solicitação excluída.', true)
              }
            />
          </>
        ) : null}
        {!ehCuidador && visita.status === 'ACEITA' ? (
          <Botao
            texto="Cancelar visita"
            tipo="perigo"
            desabilitado={agindo}
            onPress={() =>
              executar('Cancelar visita', 'Deseja realmente cancelar esta visita?', 'Cancelar visita',
                () => cancelarSolicitacao(visita.id), 'Visita cancelada.')
            }
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundo },
  conteudo: { paddingBottom: 40 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Cores.fundo, padding: 24 },
  corpo: { paddingHorizontal: 20 },
  cartao: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Cores.borda,
  },
  cartaoRosa: { backgroundColor: Cores.rosaClaro, borderColor: Cores.rosaClaro },
  topo: { flexDirection: 'row', gap: 12 },
  linhaNome: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: 18, fontWeight: '700', color: Cores.texto },
  cinza: { fontSize: 13, color: Cores.cinza, marginTop: 2 },
  destaque: { fontSize: 14, fontWeight: '700', color: Cores.roxo, marginTop: 4 },
  secao: { fontSize: 15, fontWeight: '700', color: Cores.texto, marginBottom: 10 },
  linha: { marginBottom: 8 },
  rotulo: { fontSize: 12, color: Cores.cinza },
  valor: { fontSize: 15, color: Cores.texto, marginTop: 2 },
  etapa: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  bolinha: { width: 12, height: 12, borderRadius: 6, backgroundColor: Cores.borda },
  bolinhaFeita: { backgroundColor: Cores.roxo },
  etapaTexto: { fontSize: 14, color: Cores.texto },
  erro: { color: Cores.erro, textAlign: 'center', marginBottom: 16 },
});