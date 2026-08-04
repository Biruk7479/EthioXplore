import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  TextInput,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
};

const initialExpenses: Expense[] = [
  { id: '1', title: 'Skylight Hotel', amount: 6430, category: 'Hotel', date: 'May 15' },
  { id: '2', title: 'Airport taxi', amount: 350, category: 'Transport', date: 'May 15' },
  { id: '3', title: 'Yod Abyssinia lunch', amount: 480, category: 'Food', date: 'May 15' },
  { id: '4', title: 'Museum tickets', amount: 200, category: 'Activities', date: 'May 16' },
  { id: '5', title: 'Domestic flight', amount: 3200, category: 'Transport', date: 'May 17' },
];

const categories = ['Hotel', 'Food', 'Transport', 'Activities', 'Other'];

export default function ExpensesScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const inputBg = isDark ? '#1A2F25' : '#F5F5F5';

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const addExpense = () => {
    if (!title.trim() || !amount) return;
    setExpenses((prev) => [
      {
        id: Date.now().toString(),
        title: title.trim(),
        amount: Number(amount) || 0,
        category,
        date: 'Today',
      },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
    setCategory('Food');
    setShowAdd(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Expenses</Text>
        <TouchableOpacity onPress={() => setShowAdd(true)}>
          <Icon name="add" size={26} color="#0A3D2B" />
        </TouchableOpacity>
      </View>

      {/* Total */}
      <View style={[styles.totalCard, { backgroundColor: '#0A3D2B' }]}>
        <Text style={styles.totalLabel}>Total spent</Text>
        <Text style={styles.totalValue}>ETB {total.toLocaleString()}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {expenses.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardLeft}>
              <View style={styles.catBadge}>
                <Text style={styles.catText}>{item.category}</Text>
              </View>
              <Text style={[styles.expTitle, { color: textColor }]}>{item.title}</Text>
              <Text style={[styles.expDate, { color: subText }]}>{item.date}</Text>
            </View>
            <Text style={styles.expAmount}>ETB {item.amount.toLocaleString()}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Add Modal */}
      <Modal visible={showAdd} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowAdd(false)}>
          <Pressable style={[styles.modalBox, { backgroundColor: bg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Add Expense</Text>

            <TextInput
              style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
              placeholder="Title"
              placeholderTextColor="#999"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
              placeholder="Amount (ETB)"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <View style={styles.catRow}>
              {categories.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.catChip, category === c && styles.catChipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      category === c && styles.catChipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={addExpense}>
              <Text style={styles.saveBtnText}>Save Expense</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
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
  totalCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
  },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  cardLeft: { flex: 1 },
  catBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 6,
  },
  catText: { color: '#0A3D2B', fontSize: 11, fontWeight: '600' },
  expTitle: { fontSize: 15, fontWeight: '700' },
  expDate: { fontSize: 12, marginTop: 2 },
  expAmount: { fontSize: 15, fontWeight: '800', color: '#0A3D2B' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 12,
  },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#E8E8E8',
  },
  catChipActive: { backgroundColor: '#0A3D2B' },
  catChipText: { fontSize: 12, fontWeight: '600', color: '#555' },
  catChipTextActive: { color: '#fff' },
  saveBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});