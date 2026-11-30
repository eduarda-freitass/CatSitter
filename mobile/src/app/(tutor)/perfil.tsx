
export { default } from '../perfil';

function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-');

  return `${dia}/${mes}/${ano}`;
}