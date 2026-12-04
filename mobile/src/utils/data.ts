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