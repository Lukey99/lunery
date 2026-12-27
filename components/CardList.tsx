import { View, Text, TouchableOpacity, Modal } from "react-native";
import React, { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { GeneratedEvent } from "@/constants";
import { BlurView } from "expo-blur";
import CardDetails from "./CardDetails";

type CardListProps = {
  events: GeneratedEvent[];
};

const CardList: React.FC<CardListProps> = ({ events }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [activeEvent, setActiveEvent] = useState<GeneratedEvent | null>(null);

  const handlePress = (event: GeneratedEvent) => {
    setActiveEvent(event);
    setModalVisible(true);
  };

  return (
    <View className="flex-col gap-4 overflow-visible">
      {events.map((event, index) => (
        <TouchableOpacity
          key={`option-${index}`}
          className="h-40 shadow-md shadow-purple-200"
          onPress={() => handlePress(event)}
        >
          <View
            className="w-auto h-full rounded-3xl bg-white overflow-hidden border border-purple-200 justify-start items-start
                pl-5 pt-4 pb-10"
          >
            <Text className="text-purple-500 text-2xl font-bold">
              {event.name}

            </Text>
            <Text className="text-gray-500 text-lg">{event.location}</Text>
          </View>
        </TouchableOpacity>
      ))}
      <Modal
        visible={modalVisible}
        presentationStyle="formSheet"
        onRequestClose={() => setModalVisible(false)}
        animationType="slide"
      >
        <CardDetails event={activeEvent} />
      </Modal>
    </View>
  );
};

export default CardList;
