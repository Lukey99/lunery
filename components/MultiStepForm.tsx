import { View, Text, TouchableOpacity, Animated } from "react-native";
import React, { useState, useRef, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { AntDesign } from "@expo/vector-icons";
import { MultiStepFormProps } from "@/constants";

const ProgressBar: React.FC<{ nbSteps: number; activeStep: number }> = ({
  nbSteps,
  activeStep,
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: activeStep,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [activeStep]);

  return (
    <View className="w-full h-1 rounded-full mt-6 flex-row">
      {Array.from({ length: nbSteps }, (_, index) => (
        <View
          key={index}
          className="h-full flex-1 mx-1 bg-purple-500/25 rounded-full overflow-hidden"
        >
          <Animated.View
            className="h-full bg-purple-500"
            style={{
              width: progressAnim.interpolate({
                inputRange: [index - 1, index, index + 1],
                outputRange: ["0%", "100%", "100%"],
                extrapolate: "clamp",
              }),
            }}
          />
        </View>
      ))}
    </View>
  );
};

const MultiStepForm: React.FC<MultiStepFormProps> = (props) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [formData, setFormData] = useState<{ [key: string]: any }>({});
  const [isNextDisabled, setIsNextDisabled] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setIsNextDisabled(
      props.steps[activeStep].contents.some(
        (content) =>
          !formData[content.key] ||
          (Array.isArray(formData[content.key]) &&
            formData[content.key].length === 0)
      )
    );
  }, [formData, activeStep]);

  // Fonction pour gérer les changements des inputs
  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Fonction pour passer à l'étape suivante
  const handleNextStep = () => {
    if (!isNextDisabled && activeStep < props.steps.length - 1) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setActiveStep((prev) => prev + 1);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    } else if (activeStep === props.steps.length - 1) {
      props.onSubmit(formData);
    }
  };

  // Fonction pour revenir à l'étape précédente
  const handlePreviousStep = () => {
    if (activeStep > 0) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setActiveStep((prev) => prev - 1);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }
  };

  return (
    <SafeAreaView className="h-full mx-6">
      {/* Barre de progression */}
      <ProgressBar nbSteps={props.steps.length} activeStep={activeStep} />

      {/* Titre */}
      <Text className="text-black text-4xl font-bold pt-16 pb-10">
        Trouvons une idée ensemble !
      </Text>

      {/* Contenu de l'étape */}
      <Animated.View style={{ opacity: fadeAnim }}>
        {props.steps[activeStep].contents.map((content, index) => (
          <View className="gap-4 mb-4" key={index}>
            <Text className="text-black text-2xl font-bold">
              {content.title}
            </Text>
            {React.cloneElement(content.content, {
              value: formData[content.key] || "",
              onTagsSelected: (tag: string) =>
                handleInputChange(content.key, tag),
              onChangeText: (text: string) =>
                handleInputChange(content.key, text),
            })}
          </View>
        ))}
      </Animated.View>

      {/* Boutons de navigation */}
      <View className="absolute bottom-10 left-0 right-0 gap-4 items-center">
        {/* Bouton "Suivant" */}
        <TouchableOpacity
          className={`w-2/3 px-4 py-3 rounded-xl flex-row gap-2 justify-center items-center ${
            isNextDisabled ? "bg-gray-400" : "bg-purple-500"
          }`}
          disabled={isNextDisabled}
          onPress={handleNextStep}
        >
          <Text
            className={`text-xl ${
              isNextDisabled ? "text-gray-600" : "text-white"
            }`}
          >
            Suivant
          </Text>
          <AntDesign
            name="arrowright"
            size={20}
            color={isNextDisabled ? "gray" : "white"}
          />
        </TouchableOpacity>

        {/* Bouton "Précédent" */}
        <TouchableOpacity
          className={`w-2/3 px-4 py-3 rounded-xl flex-row gap-2 justify-center items-center ${
            activeStep === 0 ? "bg-gray-400" : "bg-gray-200"
          }`}
          disabled={activeStep === 0}
          onPress={handlePreviousStep}
        >
          <AntDesign
            name="arrowleft"
            size={20}
            color={activeStep === 0 ? "gray" : "black"}
          />
          <Text
            className={`text-xl ${
              activeStep === 0 ? "text-gray-600" : "text-black"
            }`}
          >
            Précédent
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default MultiStepForm;
