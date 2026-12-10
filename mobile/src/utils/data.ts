// As datas da API são "AAAA-MM-DD" sem fuso; por isso nada de new Date(texto),
// que interpreta como UTC e mostra o dia anterior no Brasil.
export function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// "2026-09-28" -> "28 set"
export function dataCurta(data: string) {
  const [, mes, dia] = data.split('-');
  return `${Number(dia)} ${MESES[Number(mes) - 1]}`;
}

// 50 -> "R$ 50,00"
export function dinheiro(valor: number | string) {
  return `R$ ${Number(valor).toFixed(2).replace('.', ',')}`;
}

// null quando a visita já terminou (início + duração); senão, a data e a hora em que a conclusão libera.
export function esperaParaConcluir(
  { dataVisita, horario, duracao = 30 }: { dataVisita: string; horario: string; duracao?: number },
  agora = new Date()
) {
  const fim = new Date(new Date(`${dataVisita}T${horario}:00`).getTime() + duracao * 60000);
  if (agora >= fim) return null;
  const hora = String(fim.getHours()).padStart(2, '0');
  const minuto = String(fim.getMinutes()).padStart(2, '0');
  return `${fim.getDate()} ${MESES[fim.getMonth()]} às ${hora}:${minuto}`;
}

export function jaComecou(
  { dataVisita, horario }: { dataVisita: string; horario: string },
  agora = new Date()
) {
  return new Date(`${dataVisita}T${horario}:00`) <= agora;
}
