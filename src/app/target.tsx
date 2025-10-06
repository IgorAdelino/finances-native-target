import { useState, useEffect } from "react";
import { Alert, StatusBar, View } from "react-native";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { CurrencyInput } from "@/components/CurrencyInput";
import { router, useLocalSearchParams } from "expo-router";
import { useTargetDatabase } from "@/database/useTargetDatabase";

export default function Target() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);

  const params = useLocalSearchParams();
  const targetDatabase = useTargetDatabase();

  function handleSave() {
    if (!name.trim() || amount <= 0) {
      return Alert.alert("Atenção", "Preencha todos os campos");
    }

    setIsProcessing(true);

    if (params.id) {
      update();
    } else {
      create();
    }
  }

  async function create() {
    try {
      await targetDatabase.create({
        name,
        amount,
      });
      Alert.alert("Sucesso", "Meta criada com sucesso", [
        {
          text: "OK",
          onPress: () => {
            router.back();
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Erro ao criar meta");
      console.log(error);
      setIsProcessing(false);
    }
  }

  async function update() {
    try {
      await targetDatabase.update({
        id: Number(params.id),
        name,
        amount,
      });
      Alert.alert("Sucesso", "Meta atualizada com sucesso", [
        {
          text: "OK",
          onPress: () => {
            router.back();
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar meta");
      console.log(error);
      setIsProcessing(false);
    }
  }

  async function fetchDetails(id: number) {
    try {
      const response = await targetDatabase.show(id);

      if (!response) {
        throw new Error("Meta não encontrada");
      }

      setName(response.name);
      setAmount(response.amount);
    } catch (error) {
      Alert.alert("Erro", "Erro ao buscar detalhes da meta");
      console.log(error);
    }
  }

  function handleRemove() {
    if (!params.id) {
      return;
    }

    Alert.alert("Atenção", "Tem certeza que deseja remover a meta?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Remover",
        onPress: () => {
          remove();
        },
        style: "destructive",
      },
    ]);
  }

  async function remove() {
    try {
      await targetDatabase.remove(Number(params.id));
      Alert.alert("Sucesso", "Meta removida com sucesso", [
        {
          text: "OK",
          onPress: () => {
            router.replace("/");
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Erro ao remover meta");
      console.log(error);
    }
  }

  useEffect(() => {
    if (params.id) {
      fetchDetails(Number(params.id));
    }
  }, [params.id]);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <StatusBar barStyle="dark-content" />
      <PageHeader
        title="Nova meta"
        subTitle="Adicione uma nova meta"
        rightButton={
          params.id
            ? {
                icon: "delete",
                onPress: () => {
                  handleRemove();
                },
              }
            : undefined
        }
      />
      <View style={{ marginTop: 32, gap: 24 }}>
        <Input
          label="Nome da meta"
          placeholder="Ex: Comprar um carro"
          onChangeText={setName}
          value={name}
        />

        <CurrencyInput
          label="Valor da meta (R$)"
          placeholder="Ex: 1000"
          value={amount}
          onChangeValue={(value) => setAmount(value || 0)}
        />

        <Button title="Salvar" onPress={handleSave} isLoading={isProcessing} />
      </View>
    </View>
  );
}
