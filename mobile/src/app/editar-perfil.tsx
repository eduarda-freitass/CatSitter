import { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  atualizarPerfil,
  buscarPerfil,
  mensagemDeErro,
  SESSAO_EXPIRADA,
} from '@/services/perfilService';
import { avisar } from '@/utils/dialogo';
import { emailValido, formatarTelefone, parseValor, telefoneValido } from '@/utils/validacao';

export default function EditarPerfilScreen() {
  const router = useRouter();
    function voltar() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/perfil');
    }
  }
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [experiencia, setExperiencia] = useState('');
  const [valorVisita, setValorVisita] = useState('');
  const [ehCuidador, setEhCuidador] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const perfil = await buscarPerfil();

      setNome(perfil.nome);
      setTelefone(formatarTelefone(perfil.telefone));
      setEmail(perfil.email);
      setExperiencia(perfil.experiencia ?? '');
      setValorVisita(String(perfil.valorVisita ?? '').replace('.', ','));
      setEhCuidador(perfil.tipo === 'cuidador');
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

  async function handleSalvar() {
    if (!nome.trim() || !telefone.trim() || !email.trim()) {
      avisar('Atenção', 'Preencha nome, telefone e e-mail.');
      return;
    }

    if (!emailValido(email)) {
      avisar('Atenção', 'Digite um e-mail válido.');
      return;
    }

    if (!telefoneValido(telefone)) {
      avisar('Atenção', 'Digite um telefone válido.');
      return;
    }

    const valor = parseValor(valorVisita);

    if (ehCuidador && !(valor > 0)) {
      avisar('Atenção', 'Informe um valor de visita maior que zero.');
      return;
    }

    setSalvando(true);

    try {
      await atualizarPerfil({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.replace(/\D/g, ''),
        ...(ehCuidador ? { experiencia: experiencia.trim() || null, valorVisita: valor } : {}),
      });

      avisar('Sucesso', 'Perfil atualizado!');
      voltar();
    } catch (e) {
      if (e instanceof Error && e.message === SESSAO_EXPIRADA) {
        router.replace('/login');
        return;
      }

      avisar('Não foi possível salvar', mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#673AB7" />
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{erro}</Text>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={carregar}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Tentar novamente</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={voltar}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Editar perfil</Text>
      <Text style={styles.subtitle}>Atualize suas informações pessoais.</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nome completo</Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder="Digite seu nome"
          placeholderTextColor="#A18EAF"
        />

        <Text style={styles.label}>Telefone</Text>
        <TextInput
          style={styles.input}
          value={telefone}
          onChangeText={(texto) => setTelefone(formatarTelefone(texto))}
          placeholder="Digite seu telefone"
          placeholderTextColor="#A18EAF"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#A18EAF"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {ehCuidador && (
          <>
            <Text style={styles.label}>Valor por visita (R$)</Text>
            <TextInput
              style={styles.input}
              value={valorVisita}
              onChangeText={setValorVisita}
              placeholder="50,00"
              placeholderTextColor="#A18EAF"
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Sobre você</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={experiencia}
              onChangeText={setExperiencia}
              placeholder="Conte um pouco da sua experiência"
              placeholderTextColor="#A18EAF"
              multiline
            />
          </>
        )}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, salvando && styles.buttonDisabled]}
        onPress={handleSalvar}
        disabled={salvando}
        activeOpacity={0.8}
      >
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Salvar alterações</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={voltar}
        disabled={salvando}
        activeOpacity={0.8}
      >
        <Text style={styles.cancelButtonText}>Cancelar</Text>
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    backgroundColor: '#FCF9FF',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#49345B',
    textAlign: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#310B52',
  },
  subtitle: {
    fontSize: 14,
    color: '#806B91',
    marginTop: 8,
    marginBottom: 32,
  },
  form: {
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#310B52',
    marginTop: 12,
  },
  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DDF2',
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#310B52',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  saveButton: {
    height: 52,
    backgroundColor: '#673AB7',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 35,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cancelButton: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#806B91',
    fontSize: 14,
    fontWeight: '600',
  },
});