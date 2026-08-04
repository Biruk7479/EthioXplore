import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

const documents = [
  {
    id: '1',
    title: 'Flight Ticket – Addis to Lalibela',
    type: 'Ticket',
    date: 'May 17, 2026',
    icon: 'airplane-outline',
  },
  {
    id: '2',
    title: 'Hotel Voucher – Skylight Hotel',
    type: 'Voucher',
    date: 'May 15–16, 2026',
    icon: 'bed-outline',
  },
  {
    id: '3',
    title: 'e-Visa Ethiopia',
    type: 'Visa',
    date: 'Valid until Jun 2026',
    icon: 'card-outline',
  },
  {
    id: '4',
    title: 'Travel Insurance',
    type: 'Insurance',
    date: 'May 15–21, 2026',
    icon: 'shield-checkmark-outline',
  },
];

export default function TripDocumentsScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Trip Documents</Text>
        <TouchableOpacity
          onPress={() => Alert.alert('Add Document', 'Upload feature coming soon.')}
        >
          <Icon name="add" size={26} color="#0A3D2B" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={[styles.subtitle, { color: subText }]}>
          Tickets, vouchers, e-visas and more for your trip
        </Text>

        {documents.map((doc) => (
          <TouchableOpacity
            key={doc.id}
            style={[styles.card, { backgroundColor: cardBg }]}
            onPress={() =>
              Alert.alert(doc.title, `${doc.type}\n${doc.date}`)
            }
          >
            <View style={styles.iconBox}>
              <Icon name={doc.icon as any} size={24} color="#0A3D2B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.docTitle, { color: textColor }]}>{doc.title}</Text>
              <Text style={[styles.docMeta, { color: subText }]}>
                {doc.type} · {doc.date}
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        ))}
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
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 13, marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  docTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  docMeta: { fontSize: 12 },
});