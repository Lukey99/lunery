import { View, Text } from "react-native";
import React from "react";
import { GeneratedEvent } from "@/constants";

const Card: React.FC<GeneratedEvent> = (event) => {
  return (
    <View
      className="bg-white shadow-lg w-full rounded-2xl overflow-hidden border border-purple-200/50 justify-start items-start
                pl-5 py-4"
    >
      <Text className="text text-xl font-bold">{event.name}</Text>
      <Text className="text-gray-500 text-md">{event.location}</Text>
      <Text className="text-purple-500 text-md">{event.date}</Text>
    </View>
  );
};

export default Card;
