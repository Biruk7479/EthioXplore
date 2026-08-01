import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const faqs = [
  {
    id: '1',
    question: 'How do I book a hotel?',
    answer: 'Go to Home → Quick Actions → Hotels, choose a hotel and room, then complete payment.',
  },
  {
    id: '2',
    question: 'Can I cancel a booking?',
    answer: 'Yes. Go to My Bookings, select the booking and tap Cancel. Refund depends on the hotel policy.',
  },
  {
    id: '3',
    question: 'How do I save places?',
    answer: 'On any post in Community, tap the bookmark icon. Saved places appear in Saved.',
  },
  {
    id: '4',
    question: 'Is payment secure?',
    answer: 'Yes. All payments are encrypted and processed securely through trusted providers like Chapa.',
  },
];

export default function HelpSupportScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const borderColor = isDark ? '#1E3A2E' : '#EEE';

  const openEmail = () => {
    Linking.openURL('mailto:support@ethioxplore.com');
  };

  const openPhone = () => {
    Linking.openURL('tel:+251911000000');
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Help & Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Contact Cards */}
        <View style={styles.contactRow}>
          <TouchableOpacity
            style={[styles.contactCard, { backgroundColor: cardBg }]}
            onPress={openEmail}
          >
            <Ionicons name="mail-outline" size={28} color="#0A3D2B" />
            <Text style={[styles.contactTitle, { color: textColor }]}>Email Us</Text>
            <Text style={[styles.contactSub, { color: subText }]}>support@ethioxplore.com</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.contactCard, { backgroundColor: cardBg }]}
            onPress={openPhone}
          >
            <Ionicons name="call-outline" size={28} color="#0A3D2B" />
            <Text style={[styles.contactTitle, { color: textColor }]}>Call Us</Text>
            <Text style={[styles.contactSub, { color: subText }]}>+251 911 000 000</Text>
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={[styles.sectionTitle, { color: textColor }]}>Frequently Asked Questions</Text>

        {faqs.map((item) => (
          <View
            key={item.id}
            style={[styles.faqCard, { backgroundColor: cardBg, borderColor }]}
          >
            <Text style={[styles.faqQuestion, { color: textColor }]}>{item.question}</Text>
            <Text style={[styles.faqAnswer, { color: subText }]}>{item.answer}</Text>
          </View>
        ))}

        {/* Extra Help */}
        <TouchableOpacity
          style={[styles.chatBtn]}
          onPress={() =>
            Alert.alert('Coming Soon', 'Live chat will be available in the next update.')
          }
        >
          <Ionicons name="chatbubbles-outline" size={22} color="#fff" />
          <Text style={styles.chatBtnText}>Chat with Support</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  contactRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 28,
  },
  contactCard: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  contactTitle: { fontSize: 15, fontWeight: '700', marginTop: 10 },
  contactSub: { fontSize: 12, marginTop: 4, textAlign: 'center' },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 20,
    marginBottom: 14,
  },
  faqCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  faqQuestion: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  faqAnswer: { fontSize: 13, lineHeight: 20 },

  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#0A3D2B',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 30,
  },
  chatBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});