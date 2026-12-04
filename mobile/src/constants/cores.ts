export const Cores = {
  roxo: '#6B3AC4',
  roxoClaro: '#EDE5FA',
  rosa: '#F26FA3',
  rosaClaro: '#FDE8F1',
  fundo: '#F7F3FF',
  branco: '#FFFFFF',
  texto: '#33264A',
  cinza: '#8B819B',
  borda: '#EEE7F7',
  erro: '#D94B65',
};

export const STATUS: Record<string, { texto: string; fundo: string; cor: string }> = {
  PENDENTE: { texto: 'PENDENTE', fundo: Cores.rosaClaro, cor: Cores.rosa },
  ACEITA: { texto: 'ACEITA', fundo: Cores.roxoClaro, cor: Cores.roxo },
  CONCLUIDA: { texto: 'CONCLUÍDA', fundo: Cores.roxoClaro, cor: Cores.roxo },
  CANCELADA: { texto: 'CANCELADA', fundo: '#F1EDF5', cor: Cores.cinza },
};