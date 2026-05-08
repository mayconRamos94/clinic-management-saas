import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components';
import { colors, spacing, radius, typography } from '../../theme';

export default function LoginScreen() {
  const [form, setForm] = useState({ slug: 'clinica-bem-estar', email: 'admin@bem-estar.com', password: 'Demo@123' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const set = f => v => setForm(p => ({ ...p, [f]: v }));

  const handleLogin = async () => {
    if (!form.slug || !form.email || !form.password) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }
    setLoading(true);
    try {
      await login(form.slug, form.email, form.password);
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.error || 'Email ou senha incorretos');
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, opts = {}) => (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={form[key]}
        onChangeText={set(key)}
        style={s.input}
        placeholderTextColor={colors.mutedLight}
        autoCapitalize="none"
        autoCorrect={false}
        {...opts}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={s.logoBox}>
          <Text style={s.logoEmoji}>🏥</Text>
        </View>
        <Text style={s.title}>Clinica SaaS</Text>
        <Text style={s.subtitle}>Sistema de agendamento online</Text>

        {/* Form */}
        <View style={s.card}>
          {field('Endereço da clínica', 'slug', { placeholder: 'ex: clinica-dra-ana' })}
          {field('Email', 'email', { placeholder: 'email@clinica.com', keyboardType: 'email-address' })}
          {field('Senha', 'password', { placeholder: '••••••••', secureTextEntry: true })}

          <Button title="Entrar" onPress={handleLogin} loading={loading} size="lg" style={{ marginTop: spacing.sm }} />
        </View>

        {/* Demo hint */}
        <View style={s.hint}>
          <Text style={{ fontSize: typography.xs, color: colors.primary, textAlign: 'center', lineHeight: 18 }}>
            <Text style={{ fontWeight: '700' }}>Demo: </Text>
            clinica-bem-estar{'\n'}admin@bem-estar.com · Demo@123
          </Text>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  logoBox: { width: 72, height: 72, borderRadius: 20, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primaryBorder, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  logoEmoji: { fontSize: 32 },
  title: { fontSize: typography.xxl, fontWeight: '700', color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: typography.md, color: colors.muted, marginBottom: spacing.xxl },
  card: { width: '100%', backgroundColor: colors.white, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  label: { fontSize: typography.sm, fontWeight: '500', color: colors.muted, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: typography.md, color: colors.text, backgroundColor: colors.bg },
  hint: { marginTop: spacing.lg, padding: spacing.md, backgroundColor: colors.primaryLight, borderRadius: radius.md, borderWidth: 1, borderColor: colors.primaryBorder, width: '100%' },
});
