
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { apiRequest } from '@/services/api';

export default function CadastroScreen() {
  const router = useRouter();

  const [tipo, setTipo] = useState<'tutor' | 'cuidador'>('tutor');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [regiao, setRegiao] = useState('');
  const [sobre, setSobre] = useState('');
  const [valorVisita, setValorVisita] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function mostrarMensagem(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }

    Alert.alert(titulo, mensagem);
  }

  function formatarTelefone(valor: string) {
    const numeros = valor.replace(/\D/g, '').slice(0, 11);

    if (numeros.length <= 2) {
      return numeros.length ? `(${numeros}` : '';
    }

    if (numeros.length <= 7) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
    }

    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
  }

  function formatarMoeda(valor: string) {
    const numeros = valor.replace(/\D/g, '');

    if (!numeros) {
      return '';
    }

    const valorNumerico = Number(numeros) / 100;

    return valorNumerico.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  async function handleCadastro() {
    if (!nome.trim() || !email.trim() || !senha.trim() || !telefone.trim()) {
      mostrarMensagem('Atenção', 'Preencha nome, e-mail, senha e telefone.');
      return;
    }

    if (tipo === 'cuidador' && !valorVisita.trim()) {
      mostrarMensagem('Atenção', 'Informe o valor da visita.');
      return;
    }

    const valor = Number(valorVisita.replace(/\D/g, '')) / 100;

    if (tipo === 'cuidador' && (!Number.isFinite(valor) || valor <= 0)) {
      mostrarMensagem('Atenção', 'Informe um valor de visita válido.');
      return;
    }

    setCarregando(true);

    try {
      const endpoint = tipo === 'tutor' ? '/clientes' : '/cuidadores';

      const dados = tipo === 'tutor'
        ? {
            nome: nome.trim(),
            email: email.trim(),
            senha,
            telefone: telefone.replace(/\D/g, ''),
          }
        : {
            nome: nome.trim(),
            email: email.trim(),
            senha,
            telefone: telefone.replace(/\D/g, ''),
            experiencia: sobre.trim(),
            valorVisita: valor,
          };

      await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(dados),
      });

      mostrarMensagem(
        'Cadastro realizado!',
        'Sua conta foi criada com sucesso. Faça login para continuar.'
      );

      router.replace('/login');
    } catch (erro) {
      const mensagem = erro instanceof Error
        ? erro.message
        : 'Não foi possível realizar o cadastro.';

      mostrarMensagem('Erro no cadastro', mensagem);
    } finally {
      setCarregando(false);
    }
  }

  function renderInput(
    label: string,
    placeholder: string,
    value: string,
    onChangeText: (value: string) => void,
    options: {
      secureTextEntry?: boolean;
      keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'decimal-pad';
      multiline?: boolean;
    } = {}
  ) {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          style={[styles.input, options.multiline && styles.textArea]}
          placeholder={placeholder}
          placeholderTextColor="#A69BAF"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={options.secureTextEntry}
          keyboardType={options.keyboardType ?? 'default'}
          autoCapitalize={options.keyboardType === 'email-address' ? 'none' : 'sentences'}
          multiline={options.multiline}
          textAlignVertical={options.multiline ? 'top' : 'center'}
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🐱</Text>
        </View>
        <Text style={styles.logoText}>
          Cat<Text style={styles.logoPink}>Sitter</Text>
        </Text>
      </View>

      <Text style={styles.title}>Crie sua conta</Text>
      <Text style={styles.subtitle}>
        Comece uma jornada de cuidado e carinho.
      </Text>

      <Text style={styles.label}>Quero me cadastrar como</Text>

      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[styles.roleButton, tipo === 'tutor' && styles.roleSelected]}
          onPress={() => setTipo('tutor')}
        >
          <Text style={[styles.roleText, tipo === 'tutor' && styles.roleTextSelected]}>
            Tutor
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleButton, tipo === 'cuidador' && styles.roleSelected]}
          onPress={() => setTipo('cuidador')}
        >
          <Text style={[styles.roleText, tipo === 'cuidador' && styles.roleTextSelected]}>
            Cuidador
          </Text>
        </TouchableOpacity>
      </View>

      {tipo === 'cuidador' && (
        <View style={styles.photoContainer}>
          <View style={styles.photoCircle}>
            <Text style={styles.photoIcon}>＋</Text>
          </View>
          <Text style={styles.photoText}>Adicionar foto</Text>
        </View>
      )}

      {renderInput('Nome completo', 'Seu nome completo', nome, setNome)}

      {renderInput(
        'E-mail',
        'voce@email.com',
        email,
        setEmail,
        { keyboardType: 'email-address' }
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Senha</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Digite sua senha"
            placeholderTextColor="#A69BAF"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!mostrarSenha}
          />

          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setMostrarSenha(!mostrarSenha)}
            activeOpacity={0.7}
            accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? (
              <EyeOff size={20} color="#887D91" />
            ) : (
              <Eye size={20} color="#887D91" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {renderInput(
        'Telefone',
        '(00) 00000-0000',
        telefone,
        (valor) => setTelefone(formatarTelefone(valor)),
        { keyboardType: 'phone-pad' }
      )}

      {tipo === 'cuidador' && (
        <>
          {renderInput(
            'Região de atendimento',
            'Ex.: Centro e bairros próximos',
            regiao,
            setRegiao
          )}

          {renderInput(
            'Sobre você e sua experiência',
            'Conte um pouco sobre sua experiência com gatos',
            sobre,
            setSobre,
            { multiline: true }
          )}

          {renderInput(
            'Valor por visita (R$)',
            'R$ 50,00',
            valorVisita,
            (valor) => setValorVisita(formatarMoeda(valor)),
            { keyboardType: 'decimal-pad' }
          )}
        </>
      )}

      <TouchableOpacity
        style={styles.createButton}
        onPress={handleCadastro}
        activeOpacity={0.8}
        disabled={carregando}
      >
        {carregando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.createButtonText}>
            {tipo === 'tutor' ? 'Criar conta' : 'Criar perfil de Cuidador'}
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Já tem uma conta? </Text>
        <TouchableOpacity onPress={() => router.replace('/login')}>
          <Text style={styles.footerLink}>Entrar</Text>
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
    paddingTop: 45,
    paddingBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  logoIcon: {
    fontSize: 27,
  },
  logoText: {
    fontSize: 19,
    color: '#310B52',
    marginTop: 5,
  },
  logoPink: {
    color: '#EC75AC',
  },
  title: {
    fontSize: 25,
    color: '#310B52',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#887D91',
    textAlign: 'center',
    marginBottom: 27,
  },
  label: {
    fontSize: 12,
    color: '#49345B',
    marginBottom: 8,
    marginTop: 14,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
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
  photoContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  photoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FCEAF3',
    borderWidth: 1,
    borderColor: '#EC75AC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIcon: {
    color: '#EC75AC',
    fontSize: 30,
  },
  photoText: {
    color: '#EC75AC',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7,
  },
  field: {
    marginTop: 8,
  },
  input: {
    height: 49,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE7F2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    fontSize: 13,
    color: '#310B52',
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    height: 49,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE7F2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingRight: 50,
    fontSize: 13,
    color: '#310B52',
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    padding: 5,
  },
  textArea: {
    height: 85,
    paddingTop: 13,
  },
  createButton: {
    height: 52,
    backgroundColor: '#673AB7',
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    elevation: 3,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 35,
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
