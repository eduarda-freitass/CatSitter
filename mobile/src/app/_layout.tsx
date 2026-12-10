
import { View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cores } from '@/constants/cores';
import { StatusBar } from 'expo-status-bar';

// Telas cujo fundo não é Cores.fundo; a faixa do relógio acompanha.
const FUNDOS: Record<string, string> = {
  '/login': '#FCF9FF',
  '/cadastro': '#FCF9FF',
  '/perfil': '#FCF9FF',
  '/editar-perfil': '#FCF9FF',
  '/historico': '#FFF8FC',
};

export default function RootLayout() {
  const { top } = useSafeAreaInsets();
  const rota = usePathname();
  const noSplash = rota === '/';

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      />
      {/* o conteúdo rolado não passa por baixo do relógio */}
      {noSplash ? null : (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top, backgroundColor: FUNDOS[rota] ?? Cores.fundo }} />
      )}
    </>
  );
}
