import { View, TouchableOpacity, Animated, Text, Modal } from "react-native";
import React, { useRef, useEffect, useState } from "react";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { AntDesign, Entypo, Feather } from "@expo/vector-icons";
import { IconProps } from "@/constants";
import { useRoute } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import EventForm from "@/app/(modals)/EventForm";

const TabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  let route = useRoute();
  const [label, setLabel] = useState<string>("home");
  const [modalVisible, setModalVisible] = useState(false);

  const icons = {
    home: (props: IconProps) => {
      const animatedValue = useRef(
        new Animated.Value(props.isFocused ? 1.2 : 1)
      ).current;

      useEffect(() => {
        Animated.spring(animatedValue, {
          toValue: props.isFocused ? 1.2 : 1,
          useNativeDriver: true,
        }).start();
      }, [props.isFocused]);

      return (
        <Animated.View style={{ transform: [{ scale: animatedValue }] }}>
          <Feather name="home" size={22} color={props.color} />
        </Animated.View>
      );
    },
    profile: (props: IconProps) => {
      const animatedValue = useRef(
        new Animated.Value(props.isFocused ? 1.2 : 1)
      ).current;

      useEffect(() => {
        Animated.spring(animatedValue, {
          toValue: props.isFocused ? 1.2 : 1,
          useNativeDriver: true,
        }).start();
      }, [props.isFocused]);

      return (
        <Animated.View style={{ transform: [{ scale: animatedValue }] }}>
          <AntDesign name="user" size={22} color={props.color} />
        </Animated.View>
      );
    },
    create: (props: IconProps) => {
      const animatedValue = useRef(
        new Animated.Value(props.isFocused ? 1.2 : 1)
      ).current;

      useEffect(() => {
        Animated.spring(animatedValue, {
          toValue: props.isFocused ? 1.2 : 1,
          useNativeDriver: true,
        }).start();
      }, [props.isFocused]);

      return (
        <Animated.View style={{ transform: [{ scale: animatedValue }] }}>
          <AntDesign name="plus" size={30} color={props.color} />
        </Animated.View>
      );
    },
    historic: (props: IconProps) => {
      const animatedValue = useRef(
        new Animated.Value(props.isFocused ? 1.2 : 1)
      ).current;

      useEffect(() => {
        Animated.spring(animatedValue, {
          toValue: props.isFocused ? 1.2 : 1,
          useNativeDriver: true,
        }).start();
      }, [props.isFocused]);

      return (
        <Animated.View style={{ transform: [{ scale: animatedValue }] }}>
          <Entypo name="back-in-time" size={22} color={props.color} />
        </Animated.View>
      );
    },
    parameters: (props: IconProps) => {
      const animatedValue = useRef(
        new Animated.Value(props.isFocused ? 1.2 : 1)
      ).current;

      useEffect(() => {
        Animated.spring(animatedValue, {
          toValue: props.isFocused ? 1.2 : 1,
          useNativeDriver: true,
        }).start();
      }, [props.isFocused]);

      return (
        <Animated.View style={{ transform: [{ scale: animatedValue }] }}>
          <AntDesign name="setting" size={22} color={props.color} />
        </Animated.View>
      );
    },
  };

  const onPress = (screen: string) => {
    setLabel(screen);
    navigation.navigate(screen);
  };

  return (
    <View>
      <View className="absolute w-full flex-row justify-center items-center bottom-safe">
        <View className="w-[12rem] h-[4.5rem] gap-2 shadow-xl shadow-gray-400 border border-gray-200/25">
          <BlurView
            intensity={100}
            tint="extraLight"
            className="w-full h-full flex-row justify-start items-center p-4 overflow-hidden rounded-l-full"
          >
            <TouchableOpacity
              className="flex-1 items-center justify-center"
              accessibilityRole="button"
              onPress={() => onPress("home")}
            >
              {icons["home"]({
                color: label === "home" ? "#b98cdb" : "#6B7280",
                isFocused: label === "home",
              })}
              <Text className="text-xs text font-medium">Home</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 items-center justify-center"
              accessibilityRole="button"
              onPress={() => onPress("profile")}
            >
              {icons["profile"]({
                color: label === "profile" ? "#b98cdb" : "#6B7280",
                isFocused: label === "Profile",
              })}
              <Text className="text-xs text font-medium">Profile</Text>
            </TouchableOpacity>
          </BlurView>
        </View>

        <TouchableOpacity
          className="-mx-6 z-10 shadow-xl shadow-gray-400/50 border border-gray-200/25"
          accessibilityRole="button"
          onPress={() => setModalVisible(true)}
        >
          <View className="w-[5rem] h-[5rem] rounded-full overflow-hidden">
            <LinearGradient
              colors={["#D8B4FE", "#A855F7"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="overflow-hidden rounded-full"
            >
              <View className="w-[5rem] h-[5rem] rounded-full items-center justify-center">
                {icons["create"]({
                  color: "white",
                  isFocused: label === "create",
                })}
              </View>
            </LinearGradient>
          </View>
        </TouchableOpacity>
        <View className="w-[12rem] h-[4.5rem] gap-2 shadow-xl shadow-gray-400 border border-gray-200/25">
          <BlurView
            intensity={100}
            tint="extraLight"
            className="w-full h-full flex-row justify-end items-center p-4 overflow-hidden rounded-r-full"
          >
            <TouchableOpacity
              className="flex-1 items-center justify-center"
              accessibilityRole="button"
              onPress={() => onPress("historic")}
            >
              {icons["historic"]({
                color: label === "historic" ? "#b98cdb" : "#6B7280",
                isFocused: label === "historic",
              })}
              <Text className="text-xs text font-medium">Historic</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 items-center justify-center"
              accessibilityRole="button"
              onPress={() => onPress("parameters")}
            >
              {icons["parameters"]({
                color: label === "parameters" ? "#b98cdb" : "#6B7280",
                isFocused: label === "parameters",
              })}
              <Text className="text-xs text font-medium">Parameters</Text>
            </TouchableOpacity>
          </BlurView>
        </View>
      </View>
      <Modal
        visible={modalVisible}
        transparent={false}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => {
          setModalVisible(false);
        }}
      >
        <EventForm onSubmit={() => {}} />
      </Modal>
    </View>
  );
};

export default TabBar;
