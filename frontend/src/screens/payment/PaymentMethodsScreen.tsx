import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  Image,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

const savedMethods = [
  {
    id: '1',
    name: 'Chappa',
    last4: '••••••8988',
    expiry: 'Expires 12/26',
    icon: 'card',
    color: '#00A86B',
  },
  {
    id: '2',
    name: 'Mastercard',
    last4: '••••••8988',
    expiry: 'Expires 12/26',
    icon: 'card',
    color: '#EB001B',
  },
  {
    id: '3',
    name: 'Visa',
    last4: '••••••8988',
    expiry: 'Expires 12/26',
    icon: 'card',
    color: '#1A1F71',
  },
];

const addMethods = [
  { id: '1', name: 'Credit/Debit/ATM Card', icon: 'card-outline' },
  { id: '2', name: 'Net Banking', icon: 'business-outline' },
  { id: '3', name: 'EMI', icon: 'calendar-outline' },
  { id: '4', name: 'GooglePay', icon: 'logo-google' },
  { id: '5', name: 'Gift Cards & Wallet', icon: 'wallet-outline' },
];

export default function PaymentMethodsScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  // Optional: amount coming from previous screen (hotel booking etc.)
  const amount = route?.params?.amount || null;
  const onPaymentSuccess = route?.params?.onSuccess || null;

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';
  const borderColor = isDark ? '#1E3A2E' : '#EFEFEF';

  const handleSelectMethod = (id: string) => {
    setSelectedMethod(id);
  };

  const handlePay = () => {
    if (!selectedMethod) return;

    // Simulate payment success
    if (onPaymentSuccess) {
      onPaymentSuccess();
    } else {
      // Default: go to Booking Confirmed
      navigation.navigate('BookingConfirmed');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={isDark ? '#fff' : '#1A1A1A'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Payment Methods</Text>
        <TouchableOpacity>
          <Icon name="add" size={26} color={isDark ? '#fff' : '#1A1A1A'} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Saved Methods */}
        <Text style={[styles.sectionTitle, { color: textColor }]}>Saved Methods</Text>

        {savedMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.methodCard,
              {
                backgroundColor: cardBg,
                borderColor: selectedMethod === method.id ? '#D9A32A' : borderColor,
                borderWidth: selectedMethod === method.id ? 1.5 : 1,
              },
            ]}
            onPress={() => handleSelectMethod(method.id)}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: method.color + '20' }]}>
              <Icon name={method.icon as any} size={22} color={method.color} />
            </View>

            <View style={styles.methodInfo}>
              <Text style={[styles.methodName, { color: textColor }]}>{method.name}</Text>
              <Text style={[styles.methodDetails, { color: subText }]}>
                {method.last4}  •  {method.expiry}
              </Text>
            </View>

            <Icon name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>
        ))}

        {/* Add Payment Method */}
        <Text style={[styles.sectionTitle, { color: textColor, marginTop: 28 }]}>
          Add Payment Method
        </Text>

        {addMethods.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.addMethodRow, { borderBottomColor: borderColor }]}
            activeOpacity={0.7}
          >
            <View style={styles.addLeft}>
              <Icon name={item.icon as any} size={22} color={isDark ? '#A0A0A0' : '#555'} />
              <Text style={[styles.addMethodText, { color: textColor }]}>{item.name}</Text>
            </View>
            <Icon name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>
        ))}

        <Text style={[styles.secureText, { color: subText }]}>
          All Payments are secure and encrypted
        </Text>
      </ScrollView>

      {/* Pay Button (only show if amount is passed) */}
      {amount && (
        <View style={[styles.footer, { backgroundColor: bg, borderTopColor: borderColor }]}>
          <View>
            <Text style={[styles.totalLabel, { color: subText }]}>Total</Text>
            <Text style={[styles.totalAmount, { color: textColor }]}>{amount}</Text>
          </View>
          <TouchableOpacity
            style={[styles.payBtn, !selectedMethod && { opacity: 0.5 }]}
            onPress={handlePay}
            disabled={!selectedMethod}
          >
            <Text style={styles.payBtnText}>Pay Now</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 20,
    marginBottom: 14,
    marginTop: 10,
  },

  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '600',
  },
  methodDetails: {
    fontSize: 13,
    marginTop: 3,
  },

  addMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  addLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  addMethodText: {
    fontSize: 15,
    fontWeight: '500',
  },

  secureText: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 28,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 13,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  payBtn: {
    backgroundColor: '#0A3D2B',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});