import { useSQLiteContext } from "expo-sqlite";

export type TargetCreate = {
  name: string;
  amount: number;
};

export type TargetResponse = {
  id: string;
  name: string;
  amount: number;
  current: number;
  percentage: number;
  createdAt: Date;
  updatedAt: Date;
};

export type TargetUpdate = {
  id: number;
  name: string;
  amount: number;
};

export function useTargetDatabase() {
  const database = useSQLiteContext();
  async function create(data: TargetCreate) {
    const statement = await database.prepareAsync(
      "INSERT INTO targets (name, amount) VALUES ($name, $amount)"
    );

    statement.executeAsync({
      $name: data.name,
      $amount: data.amount,
    });
  }

  async function listByClosestPercentage(): Promise<TargetResponse[]> {
    return database.getAllAsync<TargetResponse>(`
        SELECT 
            targets.id,
            targets.name,
            targets.amount,
            COALESCE(SUM(transactions.amount), 0) AS current,
            COALESCE(SUM((transactions.amount) / targets.amount) * 100, 0) AS percentage,
            targets.created_at AS createdAt,
            targets.updated_at AS updatedAt
        FROM targets
        LEFT JOIN transactions ON targets.id = transactions.target_id
        GROUP BY targets.id, targets.name, targets.amount
        ORDER BY percentage DESC
    `);
  }

  function show(id: number) {
    return database.getFirstAsync<TargetResponse>(`
      SELECT 
          targets.id,
          targets.name,
          targets.amount,
          COALESCE(SUM(transactions.amount), 0) AS current,
          COALESCE(SUM((transactions.amount) / targets.amount) * 100, 0) AS percentage,
          targets.created_at AS createdAt,
          targets.updated_at AS updatedAt
      FROM targets
      LEFT JOIN transactions ON targets.id = transactions.target_id
      WHERE targets.id = ${id}
  `);
  }

  async function update(data: TargetUpdate) {
    const statement = await database.prepareAsync(`
      UPDATE targets SET
        name = $name,
        amount = $amount,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $id
      `);

    statement.executeAsync({
      $id: data.id,
      $name: data.name,
      $amount: data.amount,
    });
  }

  async function remove(id: number) {
    const statement = await database.prepareAsync(`
      DELETE FROM targets WHERE id = $id
      `);
    statement.executeAsync({ $id: id });
  }

  return {
    create,
    listByClosestPercentage,
    update,
    show,
    remove,
  };
}
