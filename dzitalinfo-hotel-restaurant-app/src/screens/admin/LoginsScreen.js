import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { spacing } from '../../theme/theme';
import {
  checkMobile,
  registerCustomer,
  normalizeMobile,
} from '../../services/authService';

export default function LoginScreen({ onLogin, theme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async () => {
    const cleanMobile = normalizeMobile(mobile);
    const cleanName = fullName.trim();

    if (cleanMobile.length < 10) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (mode === 'register' && cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const result = await checkMobile(cleanMobile);
        if (!result.exists) {
          setMode('register');
          setInfo(
            result.message ||
              'Mobile number not found in registrations. Please register with your full name.'
          );
          return;
        }

        const existing = result.user || {};
        const resolvedName =
          existing.full_name || existing.name || existing.customer_name || 'Guest';

        onLogin?.({
          username: resolvedName,
          fullName: resolvedName,
          mobile: existing.mobile || cleanMobile,
          authMode: 'login',
        });
      } else {
        const created = await registerCustomer(cleanName, cleanMobile);

        if (!created.success) {
          if (created.status === 409) {
            setMode('login');
            setInfo('Mobile number already registered. Please log in.');
            return;
          }
          setError(created.message || 'Registration failed.');
          return;
        }

        const user = created.user || {};
        const resolvedName = user.name || cleanName;

        onLogin?.({
          username: resolvedName,
          fullName: resolvedName,
          mobile: user.mobile || cleanMobile,
          authMode: 'register',
        });
      }
    } catch (err) {
      setError(err?.message || 'Could not complete request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>
          Dzitalinfo Restaurant
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {mode === 'login'
            ? 'Login with your registered mobile number'
            : 'Register with your full name and mobile number'}
        </Text>

        <View style={[styles.tabs, { borderColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
            style={[
              styles.tab,
              mode === 'login' && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'login' ? theme.primaryText : theme.text },
              ]}
            >
              Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setMode('register');
              setError('');
              setInfo('');
            }}
            style={[
              styles.tab,
              mode === 'register' && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'register' ? theme.primaryText : theme.text },
              ]}
            >
              Register
            </Text>
          </TouchableOpacity>
        </View>

        {mode === 'register' && (
          <>
            <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter full name"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surfaceAlt,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
            />
          </>
        )}

        <Text style={[styles.label, { color: theme.text }]}>Mobile Number</Text>
        <TextInput
          value={mobile}
          onChangeText={(val) => setMobile(normalizeMobile(val))}
          keyboardType="phone-pad"
          placeholder="Enter mobile number"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            {
              backgroundColor: theme.surfaceAlt,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
        />

        {info ? <Text style={styles.infoText}>{info}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          style={[
            styles.button,
            { backgroundColor: theme.primary, opacity: loading ? 0.7 : 1 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={theme.primaryText} />
          ) : (
            <Text style={[styles.buttonText, { color: theme.primaryText }]}>
              {mode === 'login' ? 'Login' : 'Register & Continue'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    padding: 3,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: spacing.md,
    fontSize: 15,
  },
  infoText: {
    color: '#1D4ED8',
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  button: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});