
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { fazerLogin } from '@/services/authService';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState<'cliente' | 'cuidador'>('cliente');
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function mostrarMensagem(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }

    Alert.alert(titulo, mensagem);
  }

  async function handleLogin() {
    if (!email.trim() || !senha.trim()) {
      mostrarMensagem('Atenção', 'Preencha seu e-mail e sua senha.');
      return;
    }

    try {
      setCarregando(true);

      const resposta = await fazerLogin(email.trim(), senha, tipo);

      mostrarMensagem('Sucesso', resposta.mensagem);

      if (tipo === 'cliente') {
        router.replace('/(tutor)' as any);
      } else {
        router.replace('/(cuidador)' as any);
      }
    } catch (erro) {
      mostrarMensagem(
        'Não foi possível entrar',
        erro instanceof Error
          ? erro.message
          : 'Erro ao conectar com o servidor.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🐾</Text>
        </View>

        <Text style={styles.logoText}>
          Cat<Text style={styles.logoPink}>Sitter</Text>
        </Text>
      </View>

      <View style={styles.welcome}>
        <Text style={styles.title}>Bem-vindo</Text>
        <Text style={styles.subtitle}>
          Entre para cuidar de quem ronrona ao seu lado.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Entrar como</Text>

        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[
              styles.roleButton,
              tipo === 'cliente' && styles.roleSelected,
            ]}
            onPress={() => setTipo('cliente')}
          >
            <Text
              style={[
                styles.roleText,
                tipo === 'cliente' && styles.roleTextSelected,
              ]}
            >
              Tutor
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleButton,
              tipo === 'cuidador' && styles.roleSelected,
            ]}
            onPress={() => setTipo('cuidador')}
          >
            <Text
              style={[
                styles.roleText,
                tipo === 'cuidador' && styles.roleTextSelected,
              ]}
            >
              Cuidador
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>E-mail</Text>

        <TextInput
          style={styles.input}
          placeholder="voce@email.com"
          placeholderTextColor="#A69BAF"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Senha</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Digite sua senha"
            placeholderTextColor="#A69BAF"
            secureTextEntry={!mostrarSenha}
            value={senha}
            onChangeText={setSenha}
          />

          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setMostrarSenha(!mostrarSenha)}
            activeOpacity={0.7}
            accessibilityLabel={
              mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
            }
          >
            {mostrarSenha ? (
              <EyeOff size={20} color="#887D91" />
            ) : (
              <Eye size={20} color="#887D91" />
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.forgotButton}
          onPress={() =>
            mostrarMensagem(
              'Recuperar senha',
              'Funcionalidade em desenvolvimento.'
            )
          }
        >
          <Text style={styles.forgotText}>Esqueci minha senha</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          activeOpacity={0.8}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.loginButtonText}>Entrar</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Ainda não tem uma conta?{' '}
        </Text>

        <TouchableOpacity onPress={() => router.push('/cadastro')}>
          <Text style={styles.footerLink}>Cadastre-se</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FCF9FF',
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 42,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  logoIcon: {
    fontSize: 30,
  },
  logoText: {
    fontSize: 20,
    color: '#310B52',
    marginTop: 8,
  },
  logoPink: {
    color: '#EC75AC',
  },
  welcome: {
    alignItems: 'center',
    marginBottom: 36,
  },
  title: {
    fontSize: 25,
    color: '#310B52',
    fontWeight: '500',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#887D91',
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 12,
    color: '#49345B',
    marginBottom: 8,
    marginTop: 15,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  roleButton: {
    flex: 1,
    height: 43,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEE7F2',
  },
  roleSelected: {
    backgroundColor: '#673AB7',
    borderColor: '#673AB7',
  },
  roleText: {
    color: '#49345B',
    fontSize: 13,
    fontWeight: '600',
  },
  roleTextSelected: {
    color: '#FFFFFF',
  },
  input: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEE7F2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    fontSize: 13,
    color: '#310B52',
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEE7F2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingRight: 50,
    fontSize: 13,
    color: '#310B52',
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    padding: 5,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 14,
    marginBottom: 26,
  },
  forgotText: {
    color: '#673AB7',
    fontSize: 12,
    fontWeight: '600',
  },
  loginButton: {
    height: 52,
    backgroundColor: '#673AB7',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 45,
  },
  footerText: {
    fontSize: 12,
    color: '#93889B',
  },
  footerLink: {
    fontSize: 12,
    color: '#EC75AC',
    fontWeight: 'bold',
  },
});
