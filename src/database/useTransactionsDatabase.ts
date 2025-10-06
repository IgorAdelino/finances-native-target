import { useSQLiteContext } from "expo-sqlite";

export type TransactionCreate = {
  target_id: number;
  amount: number;
  observation?: string;
};

export type TransactionResponse = {
  id: string;
  target_id: number;
  amount: number;
  observation?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type SummaryResponse = {
  input: number;
  output: number;
};

export function useTransactionsDatabase() {
  const database = useSQLiteContext();

  async function create(data: TransactionCreate) {
    const statement = await database.prepareAsync(
      "INSERT INTO transactions (target_id, amount, observation) VALUES ($target_id, $amount, $observation)"
    );

    statement.executeAsync({
      $target_id: data.target_id,
      $amount: data.amount,
      $observation: data.observation ?? null,
    });
  }

  async function remove(id: number) {
    const statement = await database.prepareAsync(`
      DELETE FROM transactions WHERE id = $id
      `);
    statement.executeAsync({ $id: id });
  }

  function listByTargetId(target_id: number): Promise<TransactionResponse[]> {
    return database.getAllAsync<TransactionResponse>(
      `SELECT id, target_id, amount, observation, created_at AS createdAt, updated_at AS updatedAt FROM transactions 
      WHERE target_id = ${target_id} ORDER BY created_at DESC`
    );
  }

  function summary() {
    return database.getFirstAsync<SummaryResponse>(`
      SELECT COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS input,
      COALESCE(SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END), 0) AS output
      FROM transactions
    `);
  }

  return {
    create,
    listByTargetId,
    remove,
    summary,
  };
}
