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
