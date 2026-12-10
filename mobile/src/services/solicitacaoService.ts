
import { apiRequest } from './api';

export interface GatoSolicitacao {
  id: number;
  nome: string;
  idade: number;
  raca: string;
  peso?: number;
  observacoes?: string | null;
  clienteId: number;
  // O cuidador recebe só o nome do tutor; o telefone vem no detalhe, depois de aceitar.
  Cliente?: { id: number; nome: string; telefone?: string };
}

export interface Solicitacao {
  id: number;
  dataVisita: string;
  horario: string;
  duracao: number;
  servicos: string;
  observacoes: string | null;
  valor: number;
  status: 'PENDENTE' | 'ACEITA' | 'CONCLUIDA' | 'CANCELADA';
  gatoId: number;
  cuidadorId: number | null;
  Gato?: GatoSolicitacao;
  Cuidador?: {
    id: number;
    nome: string;
    telefone: string;
    valorVisita: number;
    experiencia?: string | null;
  };
}

export interface NovaSolicitacao {
  dataVisita: string;
  horario: string;
  duracao?: number;
  servicos: string;
  observacoes?: string;
  valor: number;
  gatoId: number;
}

export async function listarSolicitacoes(): Promise<Solicitacao[]> {
  return apiRequest('/solicitacoes');
}

export async function buscarSolicitacao(id: number): Promise<Solicitacao> {
  return apiRequest(`/solicitacoes/${id}`);
}

export async function criarSolicitacao(
  dados: NovaSolicitacao
): Promise<Solicitacao> {
  return apiRequest('/solicitacoes', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export type EdicaoSolicitacao = Omit<NovaSolicitacao, 'gatoId'>;

export async function atualizarSolicitacao(
  id: number,
  dados: EdicaoSolicitacao
): Promise<Solicitacao> {
  return apiRequest(`/solicitacoes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}

export async function excluirSolicitacao(id: number): Promise<void> {
  await apiRequest(`/solicitacoes/${id}`, { method: 'DELETE' });
}

export async function aceitarSolicitacao(
  id: number
): Promise<Solicitacao> {
  return apiRequest(`/solicitacoes/${id}/aceitar`, {
    method: 'PATCH',
  });
}

export async function concluirSolicitacao(
  id: number
): Promise<Solicitacao> {
  return apiRequest(`/solicitacoes/${id}/concluir`, {
    method: 'PATCH',
  });
}

export async function cancelarSolicitacao(
  id: number
): Promise<Solicitacao> {
  return apiRequest(`/solicitacoes/${id}/cancelar`, {
    method: 'PATCH',
  });
}
