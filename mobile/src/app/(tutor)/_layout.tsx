
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useGuardaSessao } from '@/hooks/useGuardaSessao';

export default function TutorLayout() {
  useGuardaSessao('cliente');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6B3AC4',
        tabBarInactiveTintColor: '#A99BBE',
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
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="gatos"
        options={{
          title: 'Gatos',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'paw' : 'paw-outline'} size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="visitas"
        options={{
          title: 'Visitas',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
