import React from "react";
import { Tabs } from "expo-router";
import TabBar from "@/components/TabBar";
const TabsLayout = () => {
  return (
    <>
      <Tabs tabBar={(props) => <TabBar {...props} />}>
        <Tabs.Screen
          name="home"
          options={{
            title: "Home",
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="create"
          options={{
            title: "Create",
            headerShown: false,
          }}
        />

        <Tabs.Screen
          name="historic"
          options={{
            title: "Historic",
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="parameters"
          options={{
            title: "Parameters",
            headerShown: false,
          }}
        />
      </Tabs>
    </>
  );
};

export default TabsLayout;
