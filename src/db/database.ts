import { type SQLiteDatabase } from 'expo-sqlite';

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
};

/**
 * Initializes the SQLite database and creates the expenses table if it does not exist.
 */
export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
}

/**
 * Creates a new expense using the current date and returns its generated identifier.
 */
export async function addExpense(
  db: SQLiteDatabase,
  title: string,
  amount: number,
  category: string
) {
  const date = new Date().toISOString().split('T')[0];
  const result = await db.runAsync(
    'INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)',
    [title, amount, category, date]
  );
  return result.lastInsertRowId;
}

/**
 * Retrieves expenses that match the selected category and title search criteria,
 * ordered by newest insertion first.
 */
export async function getFilteredExpenses(
  db: SQLiteDatabase,
  filter: string,
  searchQuery: string
): Promise<Expense[]> {
  return await db.getAllAsync<Expense>(
    `SELECT * FROM expenses
     WHERE (? = 'All' OR category = ?)
       AND title LIKE ?
     ORDER BY id DESC`,
    [filter, filter, `%${searchQuery.trim()}%`]
  );
}

/**
 * Calculates the total amount for expenses matching the current filter and search.
 */
export async function getFilteredTotal(
  db: SQLiteDatabase,
  filter: string,
  searchQuery: string
): Promise<number> {
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) AS total FROM expenses
     WHERE (? = 'All' OR category = ?)
       AND title LIKE ?`,
    [filter, filter, `%${searchQuery.trim()}%`]
  );
  return row?.total ?? 0;
}

/**
 * Updates an existing expense identified by its primary key.
 */
export async function updateExpense(
  db: SQLiteDatabase,
  id: number,
  title: string,
  amount: number,
  category: string
) {
  await db.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?',
    [title, amount, category, id]
  );
}

/**
 * Deletes an expense identified by its primary key.
 */
export async function deleteExpense(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
}