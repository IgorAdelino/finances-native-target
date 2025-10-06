import { View, Alert, StatusBar } from "react-native";
import { PageHeader } from "@/components/PageHeader";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import { Progress } from "@/components/Progress";
import { Transaction, TransactionProps } from "@/components/Transaction";
import { List } from "@/components/List";
import { Button } from "@/components/Button";
import { useTargetDatabase } from "@/database/useTargetDatabase";
import { numberToCurrency } from "@/utils/numberToCurrency";
import { useCallback, useState } from "react";
import { Loading } from "@/components/Loading";
import { useTransactionsDatabase } from "@/database/useTransactionsDatabase";
import { TransactionTypes } from "@/utils/TransactionTypes";
import dayjs from "dayjs";

export default function InProgress() {
  const [transactions, setTransactions] = useState<TransactionProps[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const { id } = useLocalSearchParams();
  const targetDatabase = useTargetDatabase();
  const transactionsDatabase = useTransactionsDatabase();
  const [details, setDetails] = useState({
    name: "",
    current: "R$ 0,00",
    target: "R$ 0,00",
    percentage: 0,
  });

  async function fetchTargetDetails() {
    try {
      const response = await targetDatabase.show(Number(id));

      if (!response) {
        throw new Error("Meta não encontrada");
      }

      setDetails({
        name: response.name,
        current: numberToCurrency(response.current),
        target: numberToCurrency(response.amount),
        percentage: response.percentage,
      });
    } catch (error) {
      Alert.alert("Atenção", "Não foi possível buscar os detalhes da meta");
      console.log(error);
    }
  }

  async function fetchTransactions() {
    try {
      const response = await transactionsDatabase.listByTargetId(Number(id));

      setTransactions(
        response.map((item) => ({
          id: String(item.id),
          value: numberToCurrency(item.amount),
          date: dayjs(item.createdAt).format("DD/MM/YYYY [às] HH:mm"),
          description: item.observation,
          type:
            item.amount > 0 ? TransactionTypes.INPUT : TransactionTypes.OUTPUT,
        }))
      );
    } catch (error) {
      Alert.alert("Erro", "Não foi possível buscar as transações");
      console.log(error);
    }
  }

  async function fetchData() {
    const fetchTargetDetailsPromise = fetchTargetDetails();
    const fetchTransactionsPromise = fetchTransactions();

    await Promise.all([fetchTargetDetailsPromise, fetchTransactionsPromise]);
    setIsFetching(false);
  }

  function handleTransactionRemove(id: string) {
    Alert.alert("Atenção", "Tem certeza que deseja remover a transação?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Remover",
        onPress: () => {
          transactionRemove(id);
        },
        style: "destructive",
      },
    ]);
  }

  async function transactionRemove(id: string) {
    try {
      await transactionsDatabase.remove(Number(id));
      fetchData();
      Alert.alert("Sucesso", "Transação removida com sucesso");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível remover a transação");
      console.log(error);
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  if (isFetching) {
    return <Loading />;
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 32 }}>
      <StatusBar barStyle="dark-content" />
      <PageHeader
        title={details.name}
        rightButton={{
          icon: "edit",
          onPress: () => {
            router.navigate(`/target?id=${id}`);
          },
        }}
      />

      <Progress data={details} />

      <List
        data={transactions}
        title="Transações"
        renderItem={({ item }) => (
          <Transaction
            data={item}
            onRemove={() => handleTransactionRemove(item.id)}
          />
        )}
        emptyMessage="Nenhuma transação encontrada"
      />
      <Button
        title="Nova transação"
        onPress={() => {
          router.navigate(`/transaction/${id}`);
        }}
      />
    </View>
  );
}
