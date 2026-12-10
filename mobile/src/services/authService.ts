
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { apiRequest } from './api';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  experiencia?: string | null;
  valorVisita?: number;
  tipo: 'cliente' | 'cuidador';
}

interface LoginResponse {
  mensagem: string;
  token: string;
  usuario: Omit<Usuario, 'tipo'>;
}

export interface Sessao {
  token: string;
  usuario: Usuario;
}

const CHAVE_SESSAO = 'catsitter_sessao';

async function salvarSessao(sessao: Sessao) {
  const dados = JSON.stringify(sessao);

  if (Platform.OS === 'web') {
    localStorage.setItem(CHAVE_SESSAO, dados);
    return;
  }

  await SecureStore.setItemAsync(CHAVE_SESSAO, dados);
}

export async function obterSessao(): Promise<Sessao | null> {
  const dados = Platform.OS === 'web'
    ? localStorage.getItem(CHAVE_SESSAO)
    : await SecureStore.getItemAsync(CHAVE_SESSAO);

  return dados ? JSON.parse(dados) as Sessao : null;
}

export async function encerrarSessao() {
  if (Platform.OS === 'web') {
    localStorage.removeItem(CHAVE_SESSAO);
    return;
  }

  await SecureStore.deleteItemAsync(CHAVE_SESSAO);
}

export async function fazerLogin(
  email: string,
  senha: string,
  tipo: Usuario['tipo']
): Promise<LoginResponse> {
  const resposta = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email,
      senha,
      tipo,
    }),
  });

  const sessao: Sessao = {
    token: resposta.token,
    usuario: {
      ...resposta.usuario,
      tipo,
    },
  };

  await salvarSessao(sessao);

  return resposta;
}

export async function atualizarUsuarioNaSessao(dados: Partial<Usuario>) {
  const sessao = await obterSessao();

  if (!sessao) {
    return;
  }

  await salvarSessao({
    ...sessao,
    usuario: { ...sessao.usuario, ...dados },
  });
}
