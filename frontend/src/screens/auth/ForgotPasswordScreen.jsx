/**
 * EthioXplore — ForgotPasswordScreen
 *
 * Matches Figma exactly:
 *   Light mode: cream bg, dark green "Forgot Password?" title, bordered input (no card)
 *   Dark mode:  forest bg, white title, translucent input
 *   Both: lock + envelope illustration at top, wavy bottom decoration
 *
 * Navigation:
 *   navigation.goBack() — implicit (no back button shown, but hardware back works)
 *
 * Route name: 'ForgotPassword'
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
  useColorScheme,
} from 'react-native';
import Svg, { Circle, Path, Rect, G } from 'react-native-svg';

import InputField    from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import WaveBottom    from '../../components/WaveBottom';
import { Colors, Fonts } from '../../constants/tokens';

// ── Lock + Envelope illustration (SVG, matches Figma) ──
function LockEnvelopeIllustration({ dark }) {
  const circleStroke = dark ? '#B8860B' : '#D4A017';
  const lockBody     = dark ? '#0B3D2E' : '#1a5c42';
  const lockShackle  = dark ? '#C8960C' : '#D4A017';
  const envBody      = dark ? '#E8D5A3' : '#F5EFD0';
  const envFlap      = dark ? '#C8B47A' : '#D4A855';

  return (
    <View style={styles.illustrationWrap}>
      <Svg width="180" height="160" viewBox="0 0 180 160">
        {/* Circular arrow around the illustration */}
        <Path
          d="M90,20 A60,60 0 1,1 30,90"
          fill="none"
          stroke={circleStroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.8"
        />
        {/* Arrow head on the arc */}
        <Path
          d="M26,78 L30,90 L42,86"
          fill="none"
          stroke={circleStroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.8"
        />

        {/* ── Padlock body ── */}
        <G transform="translate(52, 48)">
          {/* Shackle */}
          <Path
            d="M14,24 L14,14 Q14,4 24,4 Q34,4 34,14 L34,24"
            fill="none"
            stroke={lockShackle}
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Lock body */}
          <Rect x="4" y="22" width="44" height="34" rx="8" fill={lockBody} />
          {/* Keyhole */}
          <Circle cx="26" cy="36" r="5" fill="white" opacity="0.9" />
          <Rect x="23" y="38" width="6" height="8" rx="2" fill="white" opacity="0.9" />
        </G>

        {/* ── Envelope ── */}
        <G transform="translate(98, 80)">
          {/* Envelope body */}
          <Rect x="0" y="8" width="48" height="34" rx="4" fill={envBody} />
          {/* Envelope flap */}
          <Path
            d="M0,8 L24,28 L48,8"
            fill="none"
            stroke={envFlap}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Check mark */}
          <Path
            d="M10,50 L18,58 L36,40"
            fill="none"
            stroke={Colors.forest}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      </Svg>
    </View>
  );
}

export default function ForgotPasswordScreen({ navigation }) {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [emailErr, setEmailErr] = useState('');

  const handleSend = async () => {
    setEmailErr('');
    if (!email.trim()) { setEmailErr('Email is required.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Enter a valid email.'); return; }

    setLoading(true);
    try {
      // TODO: replace with real API call when backend is ready
      // await api.post('/auth/forgot-password', { email });
      await new Promise(r => setTimeout(r, 1500));
      setSent(true);
    } catch {
      setEmailErr('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const bg         = dark ? Colors.darkBg  : Colors.cream;
  const titleColor = dark ? '#ffffff'      : Colors.forest;
  const subColor   = dark ? 'rgba(255,255,255,0.75)' : Colors.textSecondary;

  // ── Success state ──
  if (sent) {
    return (
      <View style={[styles.root, { backgroundColor: bg }]}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={bg} />
        <View style={styles.successWrap}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={[styles.heading, { color: titleColor, textAlign: 'center' }]}>
            Check your email
          </Text>
          <Text style={[styles.subText, { color: subColor, textAlign: 'center' }]}>
            We've sent a password reset link to{'\n'}{email}
          </Text>
          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.goldLink}>← Back to Login</Text>
          </TouchableOpacity>
        </View>
        <WaveBottom dark={dark} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={bg} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Top nav: back arrow ── */}
          <View style={styles.topNav}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.arrow}>←</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.container}>
            {/* ── Illustration ── */}
            <LockEnvelopeIllustration dark={dark} />

            {/* ── Heading ── */}
            <Text style={[styles.heading, { color: titleColor }]}>Forgot Password?</Text>
            <Text style={[styles.subText, { color: subColor }]}>
              Enter your email address and we'll{'\n'}send you a link to reset your password.
            </Text>

            {/* ── Input (no card wrapper — matches Figma) ── */}
            <View style={styles.inputWrap}>
              <InputField
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                dark={dark}
                error={emailErr}
                style={[
                  styles.forgotInput,
                  !dark && styles.forgotInputLight,
                ]}
              />
            </View>

            {/* ── Button ── */}
            <PrimaryButton
              label="Send Reset Link"
              onPress={handleSend}
              dark={dark}
              loading={loading}
              style={styles.btn}
            />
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
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  arrow: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.gold,
  },

  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingTop: 10,
  },

  illustrationWrap: {
    marginBottom: 32,
  },

  heading: {
    fontFamily: Fonts.display,
    fontSize: 36,
    lineHeight: 44,
    marginBottom: 12,
    textAlign: 'center',
  },
  subText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
  },

  inputWrap: {
    width: '100%',
    marginBottom: 8,
  },
  // Light mode forgot password input has a visible border (matches Figma)
  forgotInputLight: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 16,
    overflow: 'hidden',
  },

  btn: {
    width: '100%',
    marginTop: 8,
  },

  // Success state
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 100,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  backToLogin: {
    marginTop: 28,
  },
  goldLink: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.gold,
  },
});