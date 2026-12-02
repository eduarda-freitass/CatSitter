import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export function LinkDetalhes({ id }: { id: number }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.link}
      onPress={() => router.push(`/visita/${id}` as any)}
      activeOpacity={0.7}
    >
      <Text style={styles.texto}>Ver detalhes ›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginTop: 6,
  },
  texto: {
    color: '#673AB7',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
