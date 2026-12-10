// Aceita "50", "50,5", "50.5" e "1.050,00". Vírgula presente = formato brasileiro.
export function parseValor(texto: string): number {
  const limpo = texto.trim();
  const normalizado = limpo.includes(',')
    ? limpo.replace(/\./g, '').replace(',', '.')
    : limpo;

  return Number(normalizado);
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SENHA_MINIMA = 6;

export function emailValido(email: string): boolean {
  return REGEX_EMAIL.test(email.trim());
}

// Telefone brasileiro com DDD: 10 (fixo) ou 11 dígitos (celular).
export function telefoneValido(telefone: string): boolean {
  const digitos = telefone.replace(/\D/g, '').length;

  return digitos === 10 || digitos === 11;
}

// Aceita 745, 0745, 7:45 ou 07:45 e devolve "07:45"; null se não for um horário.
export function normalizarHorario(texto: string): string | null {
  const partes = /^(\d{1,2}):?(\d{2})$/.exec(texto.trim());
  if (!partes) return null;
  const [, hora, minuto] = partes;
  if (Number(hora) > 23 || Number(minuto) > 59) return null;
  return `${hora.padStart(2, '0')}:${minuto}`;
}

// "88999990001" -> "(88) 99999-0001"; funciona enquanto se digita.
export function formatarTelefone(texto: string) {
  const n = texto.replace(/\D/g, '').slice(0, 11);
  if (n.length <= 2) return n.length ? `(${n}` : '';
  const corte = n.length > 10 ? 7 : 6;
  if (n.length <= corte) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, corte)}-${n.slice(corte)}`;
}
