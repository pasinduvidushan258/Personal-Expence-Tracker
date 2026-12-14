import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  addExpense,
  deleteExpense,
  getFilteredExpenses,
  getFilteredTotal,
  updateExpense,
  type Expense,
} from '../db/database';

const CATEGORIES = ['Food', 'Transport', 'Bills', 'Other'];
const FILTER_OPTIONS = ['All', ...CATEGORIES];

export default function ExpenseTrackerScreen() {
  const db = useSQLiteContext();

  // State for the filtered expense list and aggregate summary.
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);

  // State for creating or editing an expense.
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  // State for category filtering and title search.
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Load the filtered expense records and their aggregate total from SQLite.
  const loadData = useCallback(async () => {
    const data = await getFilteredExpenses(db, selectedFilter, searchQuery);
    const sum = await getFilteredTotal(db, selectedFilter, searchQuery);
    setExpenses(data);
    setTotal(sum);
  }, [db, selectedFilter, searchQuery]);

  // Refresh the results whenever the database or filter criteria change.
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset the form to create a new expense.
  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory('Food');
  };

  // Validate input, then create or update the expense.
  const handleSave = async () => {
    const parsedAmount = Number(amount);

    if (!title.trim()) {
      Alert.alert('Invalid Input', 'Please enter an expense title.');
      return;
    }
    if (amount.trim() === '' || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid amount greater than 0.');
      return;
    }

    if (editingId !== null) {
      await updateExpense(db, editingId, title.trim(), parsedAmount, category);
    } else {
      await addExpense(db, title.trim(), parsedAmount, category);
    }

    resetForm();
    await loadData();
  };

  // Populate the form when the user selects an expense to edit.
  const handleStartEdit = (item: Expense) => {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(item.amount.toString());
    setCategory(item.category);
  };

  // Delete the selected expense and refresh the view.
  const handleDelete = async (id: number) => {
    await deleteExpense(db, id);
    if (editingId === id) {
      resetForm();
    }
    await loadData();
  };

  return (
    <View style={styles.container}>
      {/* Total Summary Card */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>
          {selectedFilter === 'All' ? 'Total Spent' : `${selectedFilter} Total`}
        </Text>
        <Text style={styles.summaryAmount}>Rs. {total.toFixed(2)}</Text>
      </View>

      {/* Add / Edit Form */}
      <View style={styles.form}>
        <Text style={styles.formTitle}>
          {editingId !== null ? 'Edit Expense' : 'New Expense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Expense title (Lunch)"
          placeholderTextColor="#94a3b8"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount (450)"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        {/* Form Category Selector */}
        <View style={styles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.chipText,
                  category === cat && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.formButtonRow}>
          <TouchableOpacity
            style={[
              styles.addButton,
              editingId !== null && styles.updateButton,
            ]}
            onPress={handleSave}
          >
            <Text style={styles.addButtonText}>
              {editingId !== null ? 'Update Expense' : '+ Add Expense'}
            </Text>
          </TouchableOpacity>

          {editingId !== null && (
            <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search Bar */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search expenses by title..."
        placeholderTextColor="#94a3b8"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Category Filter Bar */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTER_OPTIONS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                selectedFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Expense List */}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No matching expenses found.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, editingId === item.id && styles.cardEditing]}
            onPress={() => handleStartEdit(item)}
            activeOpacity={0.7}
          >
            <View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                {item.category} • {item.date}
              </Text>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.cardAmount}>
                Rs. {item.amount.toFixed(2)}
              </Text>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    padding: 16,
  },

  // Summary card
  summaryCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  summaryLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 4,
  },
  summaryAmount: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },

  // Form
  form: {
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 10,
    color: '#1e293b',
  },

  // Category chips (form)
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  chip: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#2563eb',
  },
  chipText: {
    fontSize: 12,
    color: '#475569',
  },
  chipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },

  // Buttons
  formButtonRow: {
    flexDirection: 'row',
  },
  addButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButton: {
    backgroundColor: '#059669',
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  cancelButton: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  cancelButtonText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 13,
  },

  // Search & filter
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 10,
    color: '#1e293b',
  },
  filterContainer: {
    marginBottom: 12,
  },
  filterChip: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#1e293b',
  },
  filterChipText: {
    fontSize: 12,
    color: '#475569',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },

  // Expense list
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 30,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardEditing: {
    borderColor: '#059669',
    backgroundColor: '#ecfdf5',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  cardMeta: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  cardAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  deleteText: {
    fontSize: 12,
    color: '#ef4444',
  },
});