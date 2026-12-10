import { ReactNode } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, STATUS } from '@/constants/cores';
import { Solicitacao } from '@/services/solicitacaoService';
import { dataCurta, dinheiro } from '@/utils/data';

export function Cabecalho({
  titulo,
  subtitulo,
  voltar,
}: {
  titulo: string;
  subtitulo?: string;
  voltar?: boolean;
}) {
  const router = useRouter();
  return (
    <View style={s.cabecalho}>
      {voltar ? (
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityLabel="Voltar"
          style={s.voltar}
        >
          <Ionicons name="chevron-back" size={26} color={Cores.roxo} />
        </TouchableOpacity>
      ) : null}
      <Text style={s.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={s.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

// A API não guarda foto, então o avatar é um círculo com a patinha.
export function Avatar({ tamanho = 52 }: { tamanho?: number }) {
  return (
    <View
      style={[
        s.avatar,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2 },
      ]}
    >
      <Ionicons name="paw" size={tamanho * 0.45} color={Cores.roxo} />
    </View>
  );
}

export function Selo({ status }: { status: string }) {
  const estilo = STATUS[status] ?? STATUS.PENDENTE;
  return (
    <View style={[s.selo, { backgroundColor: estilo.fundo }]}>
      <Text style={[s.seloTexto, { color: estilo.cor }]}>{estilo.texto}</Text>
    </View>
  );
}

export function Botao({
  texto,
  onPress,
  tipo = 'primario',
  carregando,
  desabilitado,
}: {
  texto: string;
  onPress: () => void;
  tipo?: 'primario' | 'suave' | 'perigo';
  carregando?: boolean;
  desabilitado?: boolean;
}) {
  const fundo = { primario: Cores.roxo, suave: Cores.roxoClaro, perigo: Cores.rosaClaro }[tipo];
  const cor = { primario: Cores.branco, suave: Cores.roxo, perigo: Cores.erro }[tipo];
  return (
    <TouchableOpacity
      style={[s.botao, { backgroundColor: fundo }, (carregando || desabilitado) && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={carregando || desabilitado}
      activeOpacity={0.85}
    >
      {carregando ? (
        <ActivityIndicator color={cor} />
      ) : (
        <Text style={[s.botaoTexto, { color: cor }]}>{texto}</Text>
      )}
    </TouchableOpacity>
  );
}

export function Campo({ rotulo, style, ...props }: TextInputProps & { rotulo: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor="#776C8F"
        style={[s.campo, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, style]}
        {...props}
      />
    </View>
  );
}

export function Abas<T extends string>({
  opcoes,
  valor,
  onChange,
}: {
  opcoes: { id: T; rotulo: string }[];
  valor: T;
  onChange: (id: T) => void;
}) {
  return (
    <View style={s.abas}>
      {opcoes.map((o) => (
        <TouchableOpacity
          key={o.id}
          style={[s.aba, valor === o.id && s.abaAtiva]}
          onPress={() => onChange(o.id)}
        >
          <Text style={[s.abaTexto, valor === o.id && s.abaTextoAtivo]}>{o.rotulo}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function Vazio({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <View style={s.vazio}>
      <Ionicons name="paw-outline" size={36} color={Cores.roxo} />
      <Text style={s.vazioTitulo}>{titulo}</Text>
      {texto ? <Text style={s.vazioTexto}>{texto}</Text> : null}
    </View>
  );
}

// No lugar do botão enquanto a visita não terminou: diz o que libera e quando.
export function AvisoConclusao({ quando }: { quando: string }) {
  return (
    <View style={s.aviso} accessible>
      <Text style={s.avisoTitulo}>Concluir visita</Text>
      <Text style={s.avisoTexto}>Você poderá concluir a partir de</Text>
      <Text style={s.avisoQuando}>{quando}</Text>
    </View>
  );
}

export function CartaoVisita({
  item,
  linha2,
  onPress,
  children,
}: {
  item: Solicitacao;
  linha2?: string;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={s.cartao}>
      <View style={s.cartaoTopo}>
        <Avatar />
        <View style={{ flex: 1 }}>
          <View style={s.linhaNome}>
            <Text style={s.nomeGato}>{item.Gato?.nome ?? `Visita #${item.id}`}</Text>
            <Selo status={item.status} />
          </View>
          {linha2 ? <Text style={s.cinza}>{linha2}</Text> : null}
          <Text style={s.destaque}>
            {dataCurta(item.dataVisita)} • {item.horario} • {item.duracao} min
          </Text>
          <Text style={s.cinza} numberOfLines={1}>
            {item.servicos} · {dinheiro(item.valor)}
          </Text>
        </View>
      </View>
      {children}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  aviso: {
    backgroundColor: Cores.roxoClaro,
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
    alignItems: 'center',
  },
  avisoTitulo: { fontSize: 15, fontWeight: '700', color: Cores.texto, marginBottom: 4 },
  avisoTexto: { fontSize: 13, color: Cores.texto, textAlign: 'center' },
  avisoQuando: { fontSize: 20, fontWeight: '700', color: Cores.roxo, marginVertical: 2 },
  cabecalho: { paddingTop: 56, paddingHorizontal: 20, paddingBottom: 12 },
  voltar: { marginLeft: -6, marginBottom: 4, alignSelf: 'flex-start' },
  titulo: { fontSize: 26, fontWeight: '700', color: Cores.texto },
  subtitulo: { fontSize: 14, color: Cores.cinza, marginTop: 4 },
  avatar: {
    backgroundColor: Cores.roxoClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selo: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  seloTexto: { fontSize: 10, fontWeight: '700' },
  botao: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  rotulo: { fontSize: 13, color: Cores.cinza, marginBottom: 6 },
  campo: {
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: Cores.texto,
  },
  abas: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  aba: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
  },
  abaAtiva: { backgroundColor: Cores.roxo, borderColor: Cores.roxo },
  abaTexto: { fontSize: 12, fontWeight: '600', color: Cores.cinza },
  abaTextoAtivo: { color: Cores.branco },
  vazio: { alignItems: 'center', padding: 32, gap: 8 },
  vazioTitulo: { fontSize: 16, fontWeight: '700', color: Cores.texto, textAlign: 'center' },
  vazioTexto: { fontSize: 13, color: Cores.cinza, textAlign: 'center' },
  cartao: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Cores.borda,
  },
  cartaoTopo: { flexDirection: 'row', gap: 12 },
  linhaNome: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomeGato: { fontSize: 17, fontWeight: '700', color: Cores.texto },
  cinza: { fontSize: 13, color: Cores.cinza, marginTop: 2 },
  destaque: { fontSize: 14, fontWeight: '700', color: Cores.roxo, marginTop: 4 },
});