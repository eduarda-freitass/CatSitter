
import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Logo } from '@/components/Logo';
import { obterSessao } from '@/services/authService';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    async function verificarSessao() {
      try {
        const sessao = await obterSessao();

        if (sessao) {
          if (sessao.usuario.tipo === 'cliente') {
            router.replace('/(tutor)' as any);
          } else {
            router.replace('/(cuidador)/explorar' as any);
          }
        } else {
          router.replace('/login');
        }
      } catch {
        router.replace('/login');
      }
    }

    verificarSessao();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.halo}>
        <Logo claro />
      </View>
      <ActivityIndicator color="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6C3BC8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
  },
  halo: {
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
