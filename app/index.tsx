import { Redirect } from "expo-router";
import { useGlobalContext } from "../context/GlobalProvider.js";
import "../global.css";
import "react-native-gesture-handler";

export default function Index() {
  const { isLoggedIn } = useGlobalContext();

  if (isLoggedIn) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/sign-in" />;
}
