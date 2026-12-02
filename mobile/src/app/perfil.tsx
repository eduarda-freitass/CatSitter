import { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { encerrarSessao, Usuario } from '@/services/authService';
import {
  buscarPerfil,
  excluirConta,
  mensagemDeErro,
  SESSAO_EXPIRADA,
} from '@/services/perfilService';
import { avisar, confirmar } from '@/utils/dialogo';

export default function PerfilScreen() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const perfil = await buscarPerfil();
      setUsuario(perfil);
    } catch (e) {
      if (e instanceof Error && e.message === SESSAO_EXPIRADA) {
        router.replace('/login');
        return;
      }

      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  async function sair() {
    await encerrarSessao();
    router.replace('/login');
  }

  async function handleSair() {
    const ok = await confirmar('Sair da conta', 'Deseja realmente sair?', 'Sair');

    if (ok) {
      await sair();
    }
  }

  async function handleExcluir() {
    const ok = await confirmar(
      'Excluir conta',
      usuario?.tipo === 'cuidador'
        ? 'Essa ação não pode ser desfeita. As visitas que você aceitou e ainda não concluiu voltam a ficar disponíveis para outros cuidadores. Deseja mesmo excluir sua conta?'
        : 'Essa ação não pode ser desfeita. Seus gatinhos e todas as suas solicitações de visita serão apagados, inclusive as já aceitas por um cuidador. Deseja mesmo excluir sua conta?',
      'Excluir'
    );

    if (!ok) {
      return;
    }

    setExcluindo(true);

    try {
      await excluirConta();
      router.replace('/login');
    } catch (e) {
      avisar('Não foi possível excluir', mensagemDeErro(e));
    } finally {
      setExcluindo(false);
    }
  }

  if (carregando && !usuario) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#673AB7" />
      </View>
    );
  }

  if (erro || !usuario) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          {erro ?? 'Não foi possível carregar o perfil.'}
        </Text>

        <TouchableOpacity
          style={[styles.editButton, styles.errorButton]}
          onPress={carregar}
          activeOpacity={0.8}
        >
          <Text style={styles.editButtonText}>Tentar novamente</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.logoutButton, styles.errorButton]}
          onPress={handleSair}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutButtonText}>Sair</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const iniciais = usuario.nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

  const ehTutor = usuario.tipo === 'cliente';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Meu perfil</Text>

      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{iniciais}</Text>
        </View>

        <Text style={styles.name}>{usuario.nome}</Text>
        <Text style={styles.role}>{ehTutor ? 'TUTOR' : 'CUIDADOR'}</Text>
      </View>

      <View style={styles.contactCard}>
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>☎</Text>
          <Text style={styles.contactText}>
            {usuario.telefone || 'Telefone não informado'}
          </Text>
        </View>

        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>✉</Text>
          <Text style={styles.contactText}>{usuario.email}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => router.push('/editar-perfil')}
        activeOpacity={0.8}
      >
        <Text style={styles.editButtonText}>Editar perfil</Text>
      </TouchableOpacity>

      {ehTutor ? (
        <>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push('/(tutor)/gatos')}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Meus gatinhos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push('/(tutor)/visitas')}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Minhas solicitações</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push('/historico')}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Histórico de animais</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push('/(cuidador)/explorar')}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Solicitações disponíveis</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push('/(cuidador)/visitas')}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonText}>Meus atendimentos</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleSair}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutButtonText}>Sair</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleExcluir}
        disabled={excluindo}
        activeOpacity={0.8}
      >
        {excluindo ? (
          <ActivityIndicator color="#C0392B" />
        ) : (
          <Text style={styles.deleteButtonText}>Excluir conta</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCF9FF',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FCF9FF',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#49345B',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorButton: {
    width: '100%',
  },
  title: {
    fontSize: 23,
    color: '#310B52',
    marginBottom: 25,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: '#E9DDF8',
    borderWidth: 2,
    borderColor: '#673AB7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#673AB7',
  },
  name: {
    fontSize: 19,
    color: '#310B52',
    fontWeight: '600',
  },
  role: {
    fontSize: 11,
    color: '#EC75AC',
    fontWeight: 'bold',
    marginTop: 6,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    gap: 20,
    marginBottom: 18,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  contactIcon: {
    fontSize: 18,
    color: '#673AB7',
  },
  contactText: {
    fontSize: 13,
    color: '#49345B',
  },
  editButton: {
    height: 49,
    borderRadius: 25,
    backgroundColor: '#F1E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  editButtonText: {
    color: '#673AB7',
    fontWeight: 'bold',
    fontSize: 13,
  },
  logoutButton: {
    height: 49,
    borderRadius: 25,
    backgroundColor: '#EC75AC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  deleteButton: {
    height: 49,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#C0392B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#C0392B',
    fontWeight: 'bold',
    fontSize: 13,
  },
});