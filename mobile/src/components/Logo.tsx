import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <View style={styles.container}>
      <View style={[styles.circulo, claro && styles.circuloGrande]}>
        <MaterialCommunityIcons name="cat" size={claro ? 56 : 34} color="#6C3BC8" />
      </View>
      <Text style={[styles.nome, claro && styles.nomeClaro]}>
        Cat<Text style={styles.rosa}>Sitter</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  circulo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  circuloGrande: { width: 104, height: 104, borderRadius: 52 },
  nome: { fontSize: 20, color: '#310B52', marginTop: 8 },
  nomeClaro: { fontSize: 34, color: '#FFFFFF', marginTop: 16 },
  rosa: { color: '#F287B7' },
});
