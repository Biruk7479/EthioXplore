/**
 * EthioXplore — RegisterScreen
 *
 * Matches Figma exactly:
 *   Light mode: cream (#F5EFE6) bg, dark green title, white card
 *   Dark mode:  forest (#0B3D2E) bg, white title, translucent green card
 *
 * Navigation:
 *   navigation.navigate('Login')   — from "Already have an account? Login"
 *   navigation.navigate('Home')    — after successful register (backend team wires this)
 *   navigation.goBack()            — back arrow
 *
 * Route name: 'Register'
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

import InputField     from '../../components/InputField';
import PrimaryButton  from '../../components/PrimaryButton';
import OrnamentDivider from '../../components/OrnamentDivider';
import SocialButtons  from '../../components/SocialButtons';
import WaveBottom     from '../../components/WaveBottom';
import { Colors, Fonts } from '../../constants/tokens';
import { homeRouteFor, useSession } from '../../store/session';
import { apiErrorMessage } from '../../services/api';

export default function RegisterScreen({ navigation }) {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  const signUp = useSession((state) => state.signUp);

  // ── Form state ──
  const [fullName,        setFullName]        = useState('');
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading,         setLoading]         = useState(false);

  // ── Error state ──
  const [nameErr,    setNameErr]    = useState('');
  const [emailErr,   setEmailErr]   = useState('');
  const [passErr,    setPassErr]    = useState('');
  const [confirmErr, setConfirmErr] = useState('');

  const validate = () => {
    let ok = true;
    setNameErr(''); setEmailErr(''); setPassErr(''); setConfirmErr('');

    if (!fullName.trim())                            { setNameErr('Full name is required.');          ok = false; }
    if (!email.trim())                               { setEmailErr('Email is required.');             ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Enter a valid email.'); ok = false; }
    if (!password)                                   { setPassErr('Password is required.');           ok = false; }
    else if (password.length < 8)                    { setPassErr('Minimum 8 characters.');           ok = false; }
    if (!confirmPassword)                            { setConfirmErr('Please confirm your password.'); ok = false; }
    else if (confirmPassword !== password)           { setConfirmErr('Passwords do not match.');       ok = false; }

    return ok;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await signUp(fullName.trim(), email.trim(), password);
      // Account created and token stored; land on the home the account's role gets.
      navigation.reset({ index: 0, routes: [{ name: homeRouteFor(user) }] });
    } catch (err) {
      const message = apiErrorMessage(err, 'Registration failed. Try again.');
      // The backend reports one message for whichever field failed (e.g. a weak
      // password) — route it to that field instead of always blaming the email,
      // so the traveller isn't told to fix a field that was already fine.
      const lower = message.toLowerCase();
      if (lower.includes('name')) {
        setNameErr(message);
      } else if (lower.includes('password')) {
        setPassErr(message);
      } else if (lower.includes('email') || lower.includes('account')) {
        setEmailErr(message);
      } else {
        setEmailErr(message);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Dynamic colours based on mode ──
  const bg         = dark ? Colors.darkBg    : Colors.cream;
  const titleColor = dark ? '#ffffff'        : Colors.forest;
  const subColor   = dark ? 'rgba(255,255,255,0.75)' : Colors.textSecondary;
  const cardBg     = dark ? 'rgba(255,255,255,0.07)' : Colors.surface;
  const arrowColor = Colors.gold;
  const topNavColor = dark ? '#ffffff' : Colors.charcoal;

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

          {/* ── Top navigation row ── */}
          <View style={styles.topNav}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top:10,bottom:10,left:10,right:10 }}>
              <Text style={[styles.arrow, { color: arrowColor }]}>←</Text>
            </TouchableOpacity>
            <Text style={[styles.topNavTitle, { color: topNavColor }]}>Sign Up</Text>
          </View>

          {/* ── Page heading ── */}
          <Text style={[styles.heading, { color: titleColor }]}>Create your account</Text>
          <Text style={[styles.subheading, { color: subColor }]}>
            Start your journey with Explore Ethiopia
          </Text>

          {/* ── Form card ── */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            {/* Ethiopian ornament divider */}
            <OrnamentDivider dark={dark} />

            <InputField
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              dark={dark}
              error={nameErr}
            />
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
            <InputField
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              dark={dark}
              error={confirmErr}
              style={{ marginBottom: 20 }}
            />

            <PrimaryButton
              label="Sign Up"
              onPress={handleSignUp}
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
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.goldLink}>Login</Text>
            </TouchableOpacity>
          </View>

          {/* spacer for wave */}
          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Wavy bottom decoration ── */}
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

  // Top nav
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    marginBottom: 28,
  },
  arrow: {
    fontSize: 22,
    fontWeight: '600',
  },
  topNavTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 17,
  },

  // Heading
  heading: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 42,
    marginBottom: 8,
  },
  subheading: {
    fontFamily: Fonts.body,
    fontSize: 15,
    marginBottom: 28,
  },

  // Card
  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 28,
  },

  // Divider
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

  // Bottom link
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