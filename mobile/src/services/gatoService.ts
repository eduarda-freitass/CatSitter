import { apiRequest } from './api';

export interface Gato {
  id: number;
  nome: string;
  idade: number;
  raca: string;
  peso: number | null;
  observacoes: string | null;
  clienteId: number;
}

export type DadosGato = Pick<Gato, 'nome' | 'idade' | 'raca' | 'peso' | 'observacoes'>;

export async function listarGatos(): Promise<Gato[]> {
  return apiRequest('/gatos');
}

export async function criarGato(dados: DadosGato): Promise<Gato> {
  return apiRequest('/gatos', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function atualizarGato(id: number, dados: DadosGato): Promise<Gato> {
  return apiRequest(`/gatos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}

export async function excluirGato(id: number): Promise<void> {
  await apiRequest(`/gatos/${id}`, { method: 'DELETE' });
}
