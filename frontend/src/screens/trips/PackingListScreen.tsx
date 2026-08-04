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
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

type PackItem = { id: string; name: string; packed: boolean };

const initialItems: PackItem[] = [
  { id: '1', name: 'Passport & visa copies', packed: true },
  { id: '2', name: 'Comfortable walking shoes', packed: false },
  { id: '3', name: 'Light jacket / sweater', packed: false },
  { id: '4', name: 'Power bank & chargers', packed: true },
  { id: '5', name: 'Sunscreen & hat', packed: false },
  { id: '6', name: 'Reusable water bottle', packed: false },
  { id: '7', name: 'Medications / first aid', packed: true },
  { id: '8', name: 'Camera / phone', packed: true },
  { id: '9', name: 'Modest clothing (churches)', packed: false },
  { id: '10', name: 'Cash (ETB) & cards', packed: false },
];

export default function PackingListScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [items, setItems] = useState<PackItem[]>(initialItems);
  const [newItem, setNewItem] = useState('');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const inputBg = isDark ? '#1A2F25' : '#F5F5F5';

  const packedCount = items.filter((i) => i.packed).length;

  const toggle = (id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i))
    );
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    setItems((prev) => [
      ...prev,
      { id: Date.now().toString(), name: newItem.trim(), packed: false },
    ]);
    setNewItem('');
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Packing List</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.progressCard, { backgroundColor: cardBg }]}>
        <Text style={[styles.progressText, { color: textColor }]}>
          {packedCount} of {items.length} packed
        </Text>
        <View style={styles.progressBg}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${items.length ? (packedCount / items.length) * 100 : 0}%`,
              },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.itemRow, { backgroundColor: cardBg }]}
            onPress={() => toggle(item.id)}
          >
            <Icon
              name={item.packed ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={item.packed ? '#0A3D2B' : '#999'}
            />
            <Text
              style={[
                styles.itemText,
                { color: textColor },
                item.packed && styles.itemPacked,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={[styles.addRow, { backgroundColor: bg }]}>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
          placeholder="Add item..."
          placeholderTextColor="#999"
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={addItem}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addItem}>
          <Icon name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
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
  progressCard: {
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
  },
  progressText: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8E8E8',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0A3D2B',
    borderRadius: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  itemText: { fontSize: 15, flex: 1 },
  itemPacked: { textDecorationLine: 'line-through', opacity: 0.5 },
  addRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  addBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0A3D2B',
    justifyContent: 'center',
    alignItems: 'center',
  },
});