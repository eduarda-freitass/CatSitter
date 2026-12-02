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
