import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { GeneratedEvent } from "@/constants";
import { format, parse } from "date-fns";
import { fr } from "date-fns/locale";
import { BlurView } from "expo-blur";

type ActiveCardProps = {
  event: GeneratedEvent;
  onPress: () => void;
};

const ActiveCard: React.FC<ActiveCardProps> = ({ event, onPress }) => {
  const parseDate = (dateStr: string) => {
    return parse(dateStr, "dd/MM/yyyy", new Date());
  };

  // Vérifier qu'il y a des tâches
  if (!event.tasks.length) {
    return (
      <View className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
        <Text>Aucune tâche</Text>
      </View>
    );
  }

  // Trier les tâches par date
  const sortedTasks = [...event.tasks].sort(
    (a, b) => parseDate(a.dueDate).getTime() - parseDate(b.dueDate).getTime()
  );

  // Calculer le pourcentage de tâches terminées
  const completedTasks = event.tasks.filter(
    (task) => task.status === "completed"
  ).length;
  const completionPercentage = Math.round(
    (completedTasks / event.tasks.length) * 100
  );

  return (
    <View className="rounded-3xl">
      <View className="rounded-3xl border border-white overflow-hidden">
        <BlurView
          intensity={75}
          tint="extraLight"
          className="flex-col justify-between"
        >
          <View className="flex-col justify-between w-full items-center gap-2 p-6">
            <Text className="text text-xs border bg-white border-purple-300 rounded-full px-2 py-1">
              Prochain événement
            </Text>
            <View className="bg-purple-200 rounded-full py-4 px-12 my-4">
              <Text className="text-purple-600 font-bold text-3xl">
                {completionPercentage}%
              </Text>
            </View>
            <View className="flex-col gap items-center">
              <Text className="text-2xl font-bold text mb-1">{event.name}</Text>
              <Text className="text-gray-500">
                Début:{" "}
                {format(parseDate(sortedTasks[0].dueDate), "dd MMMM yyyy", {
                  locale: fr,
                })}
              </Text>
              <Text className="text-gray-500">
                Événement:{" "}
                {format(parseDate(event.date), "dd MMMM yyyy", {
                  locale: fr,
                })}
              </Text>
            </View>
          </View>
          <View className="w-full border-t border-white">
            <TouchableOpacity
              className="bg-white border border-purple-100 rounded-full p-4 m-4 items-center justify-center"
              onPress={onPress}
            >
              <Text className="text-purple-600 font-bold text-xl">
                Voir l'événement
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </View>
  );
};

export default ActiveCard;
