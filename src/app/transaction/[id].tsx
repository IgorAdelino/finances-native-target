import { Alert, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { PageHeader } from "@/components/PageHeader";
import { CurrencyInput } from "@/components/CurrencyInput";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { TransactionTypes } from "@/utils/TransactionTypes";
import { TransactionType } from "@/components/TransactionType";
import { useState } from "react";
import { useTransactionsDatabase } from "@/database/useTransactionsDatabase";

export default function Transaction() {
  const [amount, setAmount] = useState(0);
  const [observation, setObservation] = useState<string>("");
  const [type, setType] = useState<TransactionTypes>(TransactionTypes.INPUT);
  const [isCreating, setIsCreating] = useState(false);
  const { id } = useLocalSearchParams();
  const transactionsDatabase = useTransactionsDatabase();

  async function handleCreate() {
    try {
      if (amount <= 0) {
        return Alert.alert(
          "Atenção",
          "Preencha o valor da transação. O valor deve ser maior que 0"
        );
      }

      setIsCreating(true);
      await transactionsDatabase.create({
        target_id: Number(id),
        amount: amount * (type === TransactionTypes.INPUT ? 1 : -1),
        observation,
      });
      Alert.alert("Sucesso", "Transação criada com sucesso", [
        {
          text: "OK",
          onPress: () => {
            router.back();
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível criar a transação");
      console.log(error);
      setIsCreating(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <PageHeader
        title="Nova transação"
        subTitle="A cada valor guardado você fica mais próximo da sua meta. Se esforce para guardar e evitar retirar"
      />
      <View style={{ marginTop: 32, gap: 24 }}>
        <TransactionType selected={type} onChange={setType} />
        <CurrencyInput
          label="Valor (R$)"
          value={amount}
          onChangeValue={(value) => setAmount(value || 0)}
        />
        <Input
          label="Motivo (opcional)"
          placeholder="Ex: Investir em CDB de 110% no banco XPTO"
          onChangeText={setObservation}
          value={observation}
        />
        <Button title="Salvar" onPress={handleCreate} isLoading={isCreating} />
      </View>
    </View>
  );
}
