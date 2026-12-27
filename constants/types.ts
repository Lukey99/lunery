import { Animated } from "react-native";

export interface MultiStepFormProps {
  steps: Array<{
    title: string;
    contents: Array<Content>;
  }>;
  onSubmit: (formData: { [key: string]: string }) => void;
}

export type Content = {
  title: string;
  key: string;
  content: React.ReactNode;
  value: any;
};

export interface EventProps {
  onSubmit: (formData: { [key: string]: string }) => void;
}

export type EventListProps = {
  events: GeneratedEvent[];
};

export interface InputProps {
  placeholder: string;
  value: string;
  onChangeText?: (text: string) => void;
  multiline?: boolean;
}

export type IconProps = {
  color: string;
  isFocused: boolean;
};

export type TagProps = {
  value: string;
  active: boolean;
  tagPressed: (value: string) => void;
};

export interface GeneratedEvent {
  name: string;
  location: string;
  date: string;
  budget: string;
  colors: Array<string>;
  tasks: Array<Task>;
  inspirations: Array<Inspiration>;
}

export type Inspiration = {
  description: string;
};

export type Task = {
  name: string;
  description: string;
  suggestions?: Array<string>;
  estimatedCost?: string;
  dueDate: string;
  status: "todo" | "in_progress" | "completed";
};
