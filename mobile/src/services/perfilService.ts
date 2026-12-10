import { apiRequest } from './api';
import {
  Usuario,
  atualizarUsuarioNaSessao,
  encerrarSessao,
  obterSessao,
} from './authService';

export const SESSAO_EXPIRADA = 'SESSAO_EXPIRADA';

export interface DadosPerfil {
  nome: string;
  email: string;
  telefone: string;
  experiencia?: string | null;
  valorVisita?: number;
}

async function usuarioDaSessao(): Promise<Usuario> {
  const sessao = await obterSessao();

  if (!sessao) {
    throw new Error(SESSAO_EXPIRADA);
  }

  return sessao.usuario;
}

function rotaDoUsuario(usuario: Usuario) {
  return usuario.tipo === 'cliente'
    ? `/clientes/${usuario.id}`
    : `/cuidadores/${usuario.id}`;
}

function montarPerfil(dados: any, tipo: Usuario['tipo'], id: number): Usuario {
  return {
    id: dados?.id ?? id,
    nome: dados?.nome ?? '',
    email: dados?.email ?? '',
    telefone: dados?.telefone ?? '',
    experiencia: dados?.experiencia ?? null,
    valorVisita: dados?.valorVisita,
    tipo,
  };
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof TypeError) {
    return 'Não foi possível conectar ao servidor. Verifique a internet e o endereço da API.';
  }

  if (erro instanceof SyntaxError) {
    return 'O servidor enviou uma resposta inválida.';
  }

  if (erro instanceof Error && erro.message) {
    return erro.message;
  }

  return 'Algo deu errado. Tente novamente.';
}

export async function buscarPerfil(): Promise<Usuario> {
  const atual = await usuarioDaSessao();
  const dados = await apiRequest(rotaDoUsuario(atual));
  const perfil = montarPerfil(dados, atual.tipo, atual.id);

  await atualizarUsuarioNaSessao(perfil);

  return perfil;
}

export async function atualizarPerfil(dados: DadosPerfil): Promise<Usuario> {
  const atual = await usuarioDaSessao();

  const corpo =
    atual.tipo === 'cuidador'
      ? dados
      : { nome: dados.nome, email: dados.email, telefone: dados.telefone };

  const resposta = await apiRequest(rotaDoUsuario(atual), {
    method: 'PUT',
    body: JSON.stringify(corpo),
  });

  const perfil = montarPerfil(resposta, atual.tipo, atual.id);

  await atualizarUsuarioNaSessao(perfil);

  return perfil;
}

export async function excluirConta(): Promise<void> {
  const atual = await usuarioDaSessao();

  await apiRequest(rotaDoUsuario(atual), { method: 'DELETE' });
  await encerrarSessao();
}