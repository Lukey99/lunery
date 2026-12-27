import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { GeneratedEvent } from "@/constants/types";
import { LinearGradient } from "expo-linear-gradient";
import ChartWrapper from "@/components/ChartWrapper";

const EventDashboard = ({
  event,
  onClose,
}: {
  event: GeneratedEvent;
  onClose: () => void;
}) => {
  return (
    <View className="flex-1 bg-white h-full mt-safe">
      <View className="flex-row p-6 items-center justify-center relative box-border">
        <TouchableOpacity
          className="bg-white w-12 h-12 rounded-full items-center justify-center shadow shadow-black/20 absolute left-4"
          onPress={() => onClose()}
        >
          <Ionicons name="close" size={24} color="black " />
        </TouchableOpacity>

        <View className="flex-col items-center justify-center">
          <Text className="text-2xl font-bold text-center">{event.name}</Text>
          <Text className="text-sm text-center">{event.date}</Text>
        </View>
      </View>

      <View className="mx-2 rounded-[3rem] overflow-hidden">
        <LinearGradient
          colors={["#8B5CF6", "#4C1D95"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="w-full h-full m-2"
        >
          <View className="w-full h-[20rem] p-6">
            <View className="flex-row items-center justify-center pb-8">
              <Text className="text-white text-2xl font-bold">Progression</Text>
            </View>
            <View className="bg-white rounded-3xl h-[10rem] p-4 border border-purple-300">
              <ChartWrapper event={event} />
            </View>
            <View className="flex-row items-center justify-between pt-2">
              <Text className="text text-xs bg-white border border-purple-300 rounded-full px-2 py-1">
                14/02/2025
              </Text>

              <Text className="text text-xs bg-white border border-purple-300 rounded-full px-2 py-1">
                28/02/2025
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};

export default EventDashboard;
