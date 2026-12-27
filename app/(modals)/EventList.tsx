import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import CardList from "@/components/CardList";
import { AntDesign } from "@expo/vector-icons";
import { GeneratedEvent } from "@/constants";

type EventListProps = {
  events: GeneratedEvent[];
  closeModal: () => void;
};

const EventList: React.FC<EventListProps> = ({ events, closeModal }) => {
  return (
    <View className="bg-background h-full w-full overflow-visible pt-safe-offset-4">
      <ScrollView className="mx-6 overflow-visible">
        <Text className="text-black text-4xl font-bold pb-10">
          Voici ce qu'on vous a concocté !
        </Text>
        <CardList events={events} />
      </ScrollView>
      <TouchableOpacity
        onPress={closeModal}
        className="bg-white shadow-lg w-14 h-14 rounded-full items-center justify-center absolute bottom-safe-offset-2 left-1/2 transform -translate-x-1/2"
      >
        <AntDesign name="close" size={32} color="black" />
      </TouchableOpacity>
    </View>
  );
};

export default EventList;
