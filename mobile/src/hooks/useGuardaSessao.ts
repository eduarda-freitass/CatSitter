import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { obterSessao, Usuario } from '@/services/authService';

// Manda para o login quem abre uma área sem sessão ou com o perfil errado.
export function useGuardaSessao(tipo: Usuario['tipo']) {
  const router = useRouter();

  useEffect(() => {
    obterSessao()
      .then((sessao) => {
        if (sessao?.usuario.tipo !== tipo) {
          router.replace('/login');
        }
      })
      .catch(() => router.replace('/login'));
  }, [tipo, router]);
}
