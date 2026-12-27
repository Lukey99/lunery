import MultiStepForm from "@/components/MultiStepForm";
import { EventProps, InputProps, MultiStepFormProps } from "@/constants";
import React, { useState } from "react";
import { TextInput, SafeAreaView } from "react-native";
import { EnumTags } from "@/constants";
import TagList from "@/components/TagList";

const Input: React.FC<InputProps> = (props) => {
  return (
    <TextInput
      className="border text-black rounded-xl p-4 border-gray-500"
      placeholder={props.placeholder}
      placeholderTextColor="#666"
      value={props.value}
      onChangeText={props.onChangeText}
      multiline={props.multiline}
    />
  );
};

const steps: MultiStepFormProps["steps"] = [
  {
    title: "Information générale",
    contents: [
      {
        key: "location",
        title: "Lieu de l'événement",
        content: <Input placeholder="Nom de l'événement" value={""} />,
        value: null,
      },
      {
        key: "nb_guest",
        title: "Nombre d'invités",
        content: <Input placeholder="Nom de l'événement" value={""} />,
        value: null,
      },
      {
        key: "date",
        title: "Date de l'événement",
        content: <Input placeholder="Date de l'événement" value={""} />,
        value: null,
      },
    ],
  },
  {
    title: "Date de l'événement",
    contents: [
      {
        key: "style",
        title: "Mot-clé pour la recherche",
        content: <TagList tags={EnumTags} />,
        value: null,
      },
    ],
  },
];

const EventForm: React.FC<EventProps> = (props) => {
  return (
    <SafeAreaView className="w-full h-full">
      <MultiStepForm
        steps={steps}
        onSubmit={(formData) => props.onSubmit(formData)}
      />
    </SafeAreaView>
  );
};

export default EventForm;
