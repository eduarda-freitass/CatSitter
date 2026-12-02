// Aceita "50", "50,5", "50.5" e "1.050,00". Vírgula presente = formato brasileiro.
export function parseValor(texto: string): number {
  const limpo = texto.trim();
  const normalizado = limpo.includes(',')
    ? limpo.replace(/\./g, '').replace(',', '.')
    : limpo;

  return Number(normalizado);
}
