import React from "react";
import { Stack } from "expo-router";
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ImageBackground,
} from "react-native";
import { StatusBar } from "expo-status-bar";

export default function AuthLayout() {
  return (
    <View className="bg-background flex-1">
      <StatusBar backgroundColor="#161622" style="light" />

      <View style={styles.header}>
        <Text style={styles.headerText}>Lunery</Text>
      </View>

      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="sign-in" />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#161622",
  },
  header: {
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  headerText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#BB86FC",
  },
});
