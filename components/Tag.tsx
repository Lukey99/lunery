import React, { useEffect, useRef } from "react";
import { Text, TouchableOpacity, Animated } from "react-native";

type TagProps = {
  value: string; // Texte affiché dans le Tag
  active: boolean; // Détermine l'état actif/inactif du Tag
  tagPressed?: (value: string) => void; // Callback déclenché au clic
};

const Tag: React.FC<TagProps> = ({ value, active, tagPressed }) => {
  // Création d'une valeur animée pour la couleur de la bordure
  const borderColorAnimation = useRef(new Animated.Value(0)).current;

  // Liste des couleurs pour l'animation (Violet -> Mauve -> Rose -> Violet)
  const gradientColors = ["#800080", "#DA70D6", "#FF1493", "#800080"]; // Violet -> Mauve -> Rose -> Violet

  // Animation déclenchée lorsque `active` change
  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.timing(borderColorAnimation, {
          toValue: gradientColors.length - 1, // Aller jusqu'à la dernière couleur
          duration: 3000, // 3 secondes pour le cycle complet
          useNativeDriver: false, // Les couleurs ne supportent pas useNativeDriver
        })
      ).start();
    } else {
      borderColorAnimation.stopAnimation();
      borderColorAnimation.setValue(0); // Réinitialiser à la première couleur
    }
  }, [active]);

  // Interpolation pour la bordure animée
  const borderColor = borderColorAnimation.interpolate({
    inputRange: gradientColors.map((_, index) => index), // Indices des couleurs
    outputRange: gradientColors, // Couleurs interpolées
  });

  return (
    <TouchableOpacity
      onPress={() => tagPressed && tagPressed(value)}
      activeOpacity={0.8}
    >
      <Animated.View
        style={{
          borderWidth: 2,

          borderRadius: 9999, // Bords complètement arrondis
          borderColor: active ? borderColor : "gray", // Blanc si inactif
          paddingHorizontal: 16,
          paddingVertical: 8,
          backgroundColor: "#FFFFFF", // Fond sombre
          alignItems: "center",
        }}
      >
        <Text style={{ color: "black", fontSize: 16 }}>{value}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default Tag;
