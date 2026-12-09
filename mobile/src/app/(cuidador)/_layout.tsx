
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useGuardaSessao } from '@/hooks/useGuardaSessao';

export default function CuidadorLayout() {
  useGuardaSessao('cuidador');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6B3AC4',
        tabBarInactiveTintColor: '#776C8F',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#EEE7F7',
          height: 65,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />

      <Tabs.Screen
        name="explorar"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw-outline" size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="visitas"
        options={{
          title: 'Visitas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
