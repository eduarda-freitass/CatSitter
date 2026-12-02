
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CHAVE_SESSAO = 'catsitter_sessao';

export async function obterToken(): Promise<string | null> {
  const dados = Platform.OS === 'web'
    ? localStorage.getItem(CHAVE_SESSAO)
    : await SecureStore.getItemAsync(CHAVE_SESSAO);

  if (!dados) {
    return null;
  }

  const sessao = JSON.parse(dados);

  return sessao.token || null;
}
