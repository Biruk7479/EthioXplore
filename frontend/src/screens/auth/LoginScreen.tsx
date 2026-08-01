/**
 * EthioXplore — LoginScreen
 *
 * Matches Figma exactly:
 *   Light mode: cream (#F5EFE6) bg, dark green "Welcome back!" title, white card
 *   Dark mode:  forest (#0B3D2E) bg, white title, translucent green card
 *   Both: gold ornament divider, grey circle icon inputs, pill Login button,
 *         gold "Forgot Password?" link, 3 social buttons, wavy bottom decoration
 *
 * Navigation:
 *   navigation.navigate('Register')       — "Don't have an account? Signup"
 *   navigation.navigate('ForgotPassword') — "Forgot Password?"
 *   navigation.navigate('Onboarding')     — after successful login (temporary)
 *   navigation.goBack()                   — back arrow
 *
 * Route name: 'Login'
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  useColorScheme,
} from 'react-native';

import InputField      from '../../components/InputField';
import PrimaryButton   from '../../components/PrimaryButton';
import OrnamentDivider from '../../components/OrnamentDivider';
import SocialButtons   from '../../components/SocialButtons';
import WaveBottom      from '../../components/WaveBottom';
import { Colors, Fonts } from '../../constants/tokens';
import { apiErrorMessage } from '../../services/api';
import { homeRouteFor, useSession } from '../../store/session';

export default function LoginScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const signIn = useSession((state) => state.signIn);

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [emailErr, setEmailErr] = useState('');
  const [passErr,  setPassErr]  = useState('');

  const validate = () => {
    let ok = true;
    setEmailErr(''); setPassErr('');
    if (!email.trim())                                   { setEmailErr('Email is required.');    ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Enter a valid email.'); ok = false; }
    if (!password)                                       { setPassErr('Password is required.');  ok = false; }
    return ok;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await signIn(email.trim(), password);
      // Hotel owners manage their hotels; everyone else lands on the traveller home tabs.
      navigation.reset({ index: 0, routes: [{ name: homeRouteFor(user) }] });
    } catch (err) {
      setPassErr(apiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  // ── Dynamic colours ──
  const bg         = dark ? Colors.darkBg  : Colors.cream;
  const titleColor = dark ? '#ffffff'      : Colors.forest;
  const subColor   = dark ? 'rgba(255,255,255,0.75)' : Colors.textSecondary;
  const cardBg     = dark ? 'rgba(255,255,255,0.07)' : Colors.surface;
  const arrowColor = Colors.gold;

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={dark ? 'light-content' : 'dark-content'}
        backgroundColor={bg}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── Top nav: just back arrow (no right title on login) ── */}
          <View style={styles.topNav}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top:10,bottom:10,left:10,right:10 }}>
              <Text style={[styles.arrow, { color: arrowColor }]}>←</Text>
            </TouchableOpacity>
          </View>

          {/* ── Page heading ── */}
          <Text style={[styles.heading, { color: titleColor }]}>Welcome back!</Text>
          <Text style={[styles.subheading, { color: subColor }]}>
            Login to continue your adventure
          </Text>

          {/* ── Form card ── */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            {/* Ethiopian ornament divider */}
            <OrnamentDivider dark={dark} />

            <InputField
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              dark={dark}
              error={emailErr}
            />
            <InputField
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              dark={dark}
              error={passErr}
            />

            {/* Forgot password — right aligned, gold text */}
            <TouchableOpacity
              style={styles.forgotWrap}
              onPress={() => navigation.navigate('ForgotPassword')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <PrimaryButton
              label="Login"
              onPress={handleLogin}
              dark={dark}
              loading={loading}
              
            />
          </View>

          {/* ── Divider ── */}
          <View style={styles.dividerRow}>
            <View style={[styles.divLine, { backgroundColor: dark ? 'rgba(255,255,255,0.2)' : Colors.border }]} />
            <Text style={[styles.divText, { color: dark ? 'rgba(255,255,255,0.5)' : Colors.textMuted }]}>
              or continue with
            </Text>
            <View style={[styles.divLine, { backgroundColor: dark ? 'rgba(255,255,255,0.2)' : Colors.border }]} />
          </View>

          {/* ── Social buttons ── */}
          <SocialButtons dark={dark} />

          {/* ── Bottom link ── */}
          <View style={styles.bottomLink}>
            <Text style={[styles.bottomText, { color: dark ? 'rgba(255,255,255,0.7)' : Colors.textPrimary }]}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.goldLink}>Signup</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <WaveBottom dark={dark} />
    </View>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },

  topNav: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    marginBottom: 28,
  },
  arrow: {
    fontSize: 22,
    fontWeight: '600',
  },

  heading: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 46,
    marginBottom: 8,
  },
  subheading: {
    fontFamily: Fonts.body,
    fontSize: 15,
    marginBottom: 28,
  },

  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 28,
  },

  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: 4,
    marginBottom: 20,
  },
  forgotText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.gold,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  divLine: { flex: 1, height: 1 },
  divText: {
    fontFamily: Fonts.body,
    fontSize: 13,
  },

  bottomLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  bottomText: {
    fontFamily: Fonts.body,
    fontSize: 14,
  },
  goldLink: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.gold,
  },
});
