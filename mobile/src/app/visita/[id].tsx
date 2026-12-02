import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { obterSessao } from '@/services/authService';
import { mensagemDeErro } from '@/services/perfilService';
import { buscarSolicitacao, Solicitacao } from '@/services/solicitacaoService';
import { formatarData } from '@/utils/data';

const STATUS: Record<string, string> = {
  PENDENTE: 'Pendente',
  ACEITA: 'Aceita',
  CONCLUIDA: 'Concluída',
  CANCELADA: 'Cancelada',
};

function Linha({ rotulo, valor }: { rotulo: string; valor?: string | number | null }) {
  if (valor === undefined || valor === null || valor === '') {
    return null;
  }

  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

export default function DetalheVisitaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [visita, setVisita] = useState<Solicitacao | null>(null);
  const [tipo, setTipo] = useState<'cliente' | 'cuidador' | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      setCarregando(true);
      setErro('');

      const [sessao, dados] = await Promise.all([
        obterSessao(),
        buscarSolicitacao(Number(id)),
      ]);

      setTipo(sessao?.usuario.tipo ?? null);
      setVisita(dados);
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

  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#673AB7" />
      </View>
    );
  }

  if (erro || !visita) {
    return (
      <View style={styles.centro}>
        <Text style={styles.erro}>{erro || 'Visita não encontrada.'}</Text>
        <TouchableOpacity style={styles.botao} onPress={carregar}>
          <Text style={styles.botaoTexto}>Tentar novamente</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={voltar}>
          <Text style={styles.voltar}>‹ Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const gato = visita.Gato;
  const tutor = gato?.Cliente;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <TouchableOpacity onPress={voltar}>
        <Text style={styles.voltar}>‹ Voltar</Text>
      </TouchableOpacity>

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Visita #{visita.id}</Text>
        <Text style={[styles.status, visita.status === 'CANCELADA' && styles.statusCancelada]}>
          {STATUS[visita.status] ?? visita.status}
        </Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.secao}>Visita</Text>
        <Linha rotulo="Data" valor={formatarData(visita.dataVisita)} />
        <Linha rotulo="Horário" valor={visita.horario} />
        <Linha rotulo="Serviços" valor={visita.servicos} />
        <Linha
          rotulo="Valor"
          valor={`R$ ${Number(visita.valor).toFixed(2).replace('.', ',')}`}
        />
        <Linha rotulo="Observações" valor={visita.observacoes} />
      </View>

      <View style={styles.cartao}>
        <Text style={styles.secao}>Gatinho</Text>
        <Linha rotulo="Nome" valor={gato?.nome} />
        <Linha rotulo="Raça" valor={gato?.raca} />
        <Linha
          rotulo="Idade"
          valor={gato ? `${gato.idade} ${gato.idade === 1 ? 'ano' : 'anos'}` : null}
        />
        <Linha rotulo="Peso" valor={gato?.peso != null ? `${gato.peso} kg` : null} />
        <Linha rotulo="Cuidados" valor={gato?.observacoes} />
      </View>

      {tipo === 'cuidador' && tutor ? (
        <View style={styles.cartao}>
          <Text style={styles.secao}>Tutor</Text>
          <Linha rotulo="Nome" valor={tutor.nome} />
          {tutor.telefone ? (
            <Linha rotulo="Telefone" valor={tutor.telefone} />
          ) : (
            <Text style={styles.aviso}>
              O telefone do tutor aparece depois que você aceitar a visita.
            </Text>
          )}
        </View>
      ) : null}

      {tipo === 'cliente' ? (
        <View style={styles.cartao}>
          <Text style={styles.secao}>Cuidador</Text>
          {visita.Cuidador ? (
            <>
              <Linha rotulo="Nome" valor={visita.Cuidador.nome} />
              <Linha rotulo="Telefone" valor={visita.Cuidador.telefone} />
              <Linha rotulo="Experiência" valor={visita.Cuidador.experiencia} />
            </>
          ) : (
            <Text style={styles.aviso}>Nenhum cuidador aceitou esta visita ainda.</Text>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FCF9FF' },
  conteudo: { padding: 20, paddingTop: 55, paddingBottom: 40 },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCF9FF',
    padding: 24,
  },
  voltar: { color: '#673AB7', fontWeight: 'bold', fontSize: 15, marginTop: 14 },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
  },
  titulo: { fontSize: 25, fontWeight: 'bold', color: '#310B52' },
  status: {
    backgroundColor: '#EDE5FA',
    color: '#673AB7',
    fontWeight: 'bold',
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
  },
  statusCancelada: { backgroundColor: '#FCE8F1', color: '#D64B8C' },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EEE7F7',
  },
  secao: { fontSize: 16, fontWeight: 'bold', color: '#310B52', marginBottom: 10 },
  linha: { marginBottom: 8 },
  rotulo: { fontSize: 12, color: '#8D7A9E' },
  valor: { fontSize: 15, color: '#33264A', marginTop: 2 },
  aviso: { fontSize: 13, color: '#8D7A9E' },
  erro: { color: '#D94B65', textAlign: 'center', marginBottom: 16, fontSize: 15 },
  botao: {
    backgroundColor: '#673AB7',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 22,
  },
  botaoTexto: { color: '#FFFFFF', fontWeight: 'bold' },
});
