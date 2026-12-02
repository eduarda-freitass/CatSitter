import { Platform } from 'react-native';
import { router } from 'expo-router';
import { obterToken } from './tokenStorage';

// Padrão para desenvolvimento: web usa localhost e o emulador Android acessa
// o PC por 10.0.2.2. Celular físico precisa de EXPO_PUBLIC_API_URL.
const URL_PADRAO =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:3000'
    : 'http://localhost:3000';

// Pode ser trocada pela variável EXPO_PUBLIC_API_URL (veja mobile/.env.example)
const API_URL = process.env.EXPO_PUBLIC_API_URL || URL_PADRAO;

let redirecionando = false;

async function tratarSessaoExpirada() {
  if (redirecionando) {
    return;
  }

  redirecionando = true;

  try {
    // import dinâmico para evitar dependência circular com o authService
    const { encerrarSessao } = await import('./authService');
    await encerrarSessao();
    router.replace('/login');
  } finally {
    redirecionando = false;
  }
}

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = await obterToken();

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Não foi possível conectar ao servidor. Verifique a internet e o endereço da API.'
    );
  }

  let data: any = null;

  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch {
      throw new Error('O servidor enviou uma resposta inválida.');
    }
  }

  // 401 com token enviado = sessão vencida. No login (sem token), 401 é
  // só "e-mail ou senha incorretos" e segue o fluxo normal de erro.
  if (response.status === 401 && token) {
    await tratarSessaoExpirada();
    throw new Error('Sua sessão expirou. Entre novamente.');
  }

  if (!response.ok) {
    throw new Error(data?.erro || 'Erro ao conectar com o servidor.');
  }

  return data;
}