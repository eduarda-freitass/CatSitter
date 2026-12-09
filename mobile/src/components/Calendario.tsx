import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Cores } from '@/constants/cores';
import { hojeISO } from '@/utils/data';

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function iso(ano: number, mes: number, dia: number) {
  return `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function Calendario({
  valor,
  onSelecionar,
}: {
  valor: string;
  onSelecionar: (data: string) => void;
}) {
  const [mes, setMes] = useState(() => {
    const [a, m] = valor ? valor.split('-').map(Number) : [];
    const hoje = new Date();
    return a ? new Date(a, m - 1, 1) : new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });
  const ano = mes.getFullYear();
  const m = mes.getMonth();
  const vazios = new Date(ano, m, 1).getDay();
  const dias = new Date(ano, m + 1, 0).getDate();
  const hoje = hojeISO();

  function mudar(delta: number) {
    setMes(new Date(ano, m + delta, 1));
  }

  return (
    <View style={s.caixa}>
      <View style={s.topo}>
        <TouchableOpacity onPress={() => mudar(-1)}>
          <Text style={s.seta}>‹</Text>
        </TouchableOpacity>
        <Text style={s.mes}>
          {mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity onPress={() => mudar(1)}>
          <Text style={s.seta}>›</Text>
        </TouchableOpacity>
      </View>
      <View style={s.linha}>
        {SEMANA.map((d, i) => (
          <Text key={i} style={s.semana}>
            {d}
          </Text>
        ))}
      </View>
      <View style={s.linha}>
        {Array.from({ length: vazios }, (_, i) => (
          <View key={`v${i}`} style={s.celula} />
        ))}
        {Array.from({ length: dias }, (_, i) => {
          const data = iso(ano, m, i + 1);
          const passado = data < hoje;
          const marcado = data === valor;
          return (
            <TouchableOpacity
              key={data}
              style={[s.celula, marcado && s.celulaMarcada]}
              disabled={passado}
              onPress={() => onSelecionar(data)}
            >
              <Text style={[s.dia, passado && s.diaPassado, marcado && s.diaMarcado]}>{i + 1}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  caixa: {
    backgroundColor: Cores.branco,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.borda,
    padding: 12,
    marginBottom: 14,
  },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  seta: { fontSize: 26, color: Cores.roxo, paddingHorizontal: 10 },
  mes: { fontWeight: '700', color: Cores.texto, textTransform: 'capitalize' },
  linha: { flexDirection: 'row', flexWrap: 'wrap' },
  semana: { width: '14.28%', textAlign: 'center', color: Cores.cinza, fontSize: 12, marginBottom: 4 },
  celula: { width: '14.28%', height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19 },
  celulaMarcada: { backgroundColor: Cores.roxo },
  dia: { color: Cores.texto, fontSize: 14 },
  diaPassado: { color: '#CFC6DA' },
  diaMarcado: { color: Cores.branco, fontWeight: '700' },
});