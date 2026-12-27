import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  View,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import EventForm from "../(modals)/EventForm";
import EventList from "../(modals)/EventList";
import { GeneratedEvent, eventsTest, nextEvent } from "@/constants";
import { LinearGradient } from "expo-linear-gradient";
import Card from "@/components/Card";
import ActiveCard from "@/components/ActiveCard";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";

const HomePage = () => {
  const [events, setEvents] = useState<GeneratedEvent[]>(eventsTest);
  const [modalVisible, setModalVisible] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [eventDetailsVisible, setEventDetailsVisible] = useState(false);
  const router = useRouter();

  const handleSubmit = async (formData: { [key: string]: string }) => {
    let response;
    if (formData) {
      // response = await apiClient.post("/ai/events", formData);
      // setEvents([...events, response.data]);
    }
  };

  const navDetail = () => {
    router.push("/event_details");
  };

  return (
    <ImageBackground
      source={require("@/assets/images/background.png")}
      resizeMode="cover"
      className="flex-1"
    >
      <SafeAreaView className="w-full h-full">
        <Modal
          visible={notificationsVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setNotificationsVisible(false)}
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={() => setNotificationsVisible(false)}
          >
            <View className="absolute right-4 top-safe-offset-16 w-80 bg-white rounded-2xl shadow-xl">
              <View className="p-4 border-b border-gray-100">
                <Text className="text-lg font-bold">Notifications</Text>
              </View>
              <ScrollView className="max-h-96">
                <View className="p-4">
                  <Text className="text-gray-500 text-center">
                    Aucune notification pour le moment
                  </Text>
                </View>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        <ScrollView
          className="h-full mx-4 overflow-visible mb-safe-offset-20"
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
        >
          <View className="flex-col gap-4">
            <View className="pt-6 pb-6 flex-row justify-between items-center relative">
              <View className="flex-col">
                <Text className="text-xl text">Hello,</Text>
                <Text className="text-2xl font-bold text">Kévin Nguyen !</Text>
              </View>

              <TouchableOpacity
                className="z-50 right-0 w-12 h-12 bg-white rounded-full items-center justify-center shadow-sm"
                onPress={() => setNotificationsVisible(true)}
              >
                <View className="relative">
                  <Ionicons
                    name="notifications-outline"
                    size={24}
                    color="#A855F7"
                  />
                  <View className="absolute -top-2.5 -right-2.5 w-3 h-3 bg-red-500 rounded-full" />
                </View>
              </TouchableOpacity>
            </View>
            <View className="w-full gap-4 overflow-hidden rounded-2xl border border-white/75">
              <BlurView
                intensity={75}
                tint="extraLight"
                className="flex-col justify-between items-center py-4 px-4 gap-4"
              >
                <Text className="w-full text-black text-2xl pt-2 pr-2">
                  Organiser un nouvel événement avec votre assistant Lunery
                </Text>
                <View className="w-auto items-center shadow-lg shadow-black/15">
                  <TouchableOpacity
                    onPress={() => setModalVisible(true)}
                    className="rounded-xl overflow-hidden"
                  >
                    <LinearGradient
                      colors={["#D8B4FE", "#A855F7"]}
                      start={{ x: 1, y: 1 }}
                      end={{ x: 0, y: 0 }}
                    >
                      <View className="flex-row items-center justify-center gap-2 py-2 px-8">
                        <Text className="text-lg text-white font-bold">
                          Créer un nouvel événement
                        </Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>

            <ActiveCard event={nextEvent} onPress={() => navDetail()} />

            <View className="rounded-2xl overflow-hidden border border-white">
              <BlurView intensity={100} tint="extraLight">
                <View className="flex-col gap-4 p-6 items-start">
                  <Text className="text text-xs border bg-white border-purple-300 rounded-full px-2 py-1">
                    Autres événements
                  </Text>
                  <View className="flex-col gap-4 rounded-2xl w-full">
                    {events.map((event: GeneratedEvent, index: number) => (
                      <Card key={`event-${index}`} {...event} />
                    ))}
                  </View>
                </View>
              </BlurView>
            </View>
          </View>
        </ScrollView>
        <Modal
          animationType="slide"
          transparent={false}
          visible={!isFullScreen && modalVisible}
          presentationStyle="formSheet"
          onRequestClose={() => {
            setModalVisible(!modalVisible);
          }}
        >
          <EventForm onSubmit={(formData) => handleSubmit(formData)} />
        </Modal>
        <Modal
          visible={isFullScreen && modalVisible}
          transparent={false}
          presentationStyle="fullScreen"
          animationType="slide"
        >
          <EventList
            events={events}
            closeModal={() => setModalVisible(false)}
          />
        </Modal>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default HomePage;
