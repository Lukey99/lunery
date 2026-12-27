import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import React from "react";
import { GeneratedEvent } from "@/constants";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const CardDetails = ({ event }: { event: GeneratedEvent | null }) => {
  if (!event) return null;
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 overflow-visible">
        {/* En-tête avec dégradé */}
        <View className="shadow">
          <LinearGradient
            colors={["#A855F7", "#D8B4FE"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View className="p-6 pb-16 rounded-b-[32px]">
              <Text className="text-white text-4xl font-bold mb-2">
                {event.name}
              </Text>
              <View className="flex-row items-center">
                <Ionicons name="location" size={20} color="white" />
                <Text className="text-white text-lg ml-1">
                  {event.location}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Carte d'informations principales */}
        <View className="mx-6 -mt-12 bg-white rounded-3xl shadow-lg p-6 space-y-4">
          <View className="flex-row justify-between items-center">
            <View className="items-start">
              <Text className="text-gray-500 text-sm mb-1">Date</Text>
              <Text className="text-gray-900 font-semibold">{event.date}</Text>
            </View>
            <View className="h-12 w-[1px] bg-gray-200" />
            <View className="items-end">
              <Text className="text-gray-500 text-sm mb-1">Budget</Text>
              <Text className="text-gray-900 font-semibold">
                {event.budget}€
              </Text>
            </View>
          </View>
        </View>

        <View className="p-6 gap-8">
          {/* Section Tâches */}
          <View>
            <View className="flex-row items-center mb-4">
              <Ionicons name="list" size={24} color="#4B5563" />
              <Text className="text-xl font-bold ml-2 text-gray-700">
                Tâches
              </Text>
            </View>
            <View className="gap-4">
              {event.tasks.map((task, index) => (
                <View
                  key={index}
                  className="bg-gray-50 rounded-2xl p-5 border border-purple-500"
                >
                  <View className="flex-row justify-between items-start mb-3">
                    <Text className="text-lg font-semibold flex-1 mr-4">
                      {task.name}
                    </Text>
                    {task.status && (
                      <View
                        className={`px-3 py-1 rounded-full ${
                          task.status === "completed"
                            ? "bg-green-100"
                            : task.status === "in_progress"
                            ? "bg-blue-100"
                            : "bg-gray-100"
                        }`}
                      >
                        <Text
                          className={`text-sm ${
                            task.status === "completed"
                              ? "text-green-700"
                              : task.status === "in_progress"
                              ? "text-purple-700"
                              : "text-gray-700"
                          }`}
                        >
                          {task.status}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-gray-600 mb-3">{task.description}</Text>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-500 text-sm">
                      Pour le {task.dueDate}
                    </Text>
                    {task.estimatedCost && (
                      <Text className="text-purple-600 font-medium">
                        {task.estimatedCost}€
                      </Text>
                    )}
                  </View>
                  {task.suggestions && (
                    <View className="mt-4 bg-white rounded-xl border border-purple-200 p-4">
                      <Text className="font-medium mb-2 text-gray-700">
                        Suggestions
                      </Text>
                      {task.suggestions.map((suggestion, idx) => (
                        <View key={idx} className="flex-row items-center mb-2">
                          <View className="w-2 h-2 rounded-full bg-purple-400 mr-2" />
                          <Text className="text-gray-600">{suggestion}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Section Inspirations */}
          <View>
            <View className="flex-row items-center mb-4">
              <Ionicons name="bulb" size={24} color="#4B5563" />
              <Text className="text-xl font-bold ml-2 text-gray-700">
                Inspirations
              </Text>
            </View>
            <View className="gap-3">
              {event.inspirations.map((inspiration, index) => (
                <View
                  key={index}
                  className="bg-gray-50 rounded-2xl p-5 border border-gray-100"
                >
                  <Text className="text-gray-600">
                    {inspiration.description}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Espace pour le bouton */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bouton centré */}
      <View className="absolute bottom-safe-offset-4 w-full">
        <TouchableOpacity
          className="bg-purple-500 rounded-2xl w-2/3 py-4 mx-auto items-center shadow-xl"
          style={{
            shadowColor: "#1D4ED8",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
          }}
          onPress={() => console.log("Sélectionné")}
        >
          <Text className="text-white font-semibold text-lg">
            Sélectionner cet événement
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CardDetails;
