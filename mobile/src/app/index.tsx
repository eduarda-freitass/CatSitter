
import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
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
      <ActivityIndicator size="large" color={Colors.light.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
