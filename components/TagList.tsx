import { View } from "react-native";
import React from "react";
import Tag from "./Tag";

const TagList: React.FC<{
  tags: Array<string>;
  onTagsSelected?: (selectedTags: string[]) => void;
}> = ({ tags, onTagsSelected }) => {
  const [activeTags, setActiveTags] = React.useState<Array<string>>([]);

  const handleOnPress = (value: string) => {
    const updatedTags = activeTags.includes(value)
      ? activeTags.filter((t) => t !== value)
      : [...activeTags, value];
    setActiveTags(updatedTags);
    if (onTagsSelected) onTagsSelected(updatedTags);
  };

  const isActive = (value: string) => {
    if (activeTags.includes(value)) {
      return true;
    } else {
      return false;
    }
  };

  return (
    <View className="flex-row flex-wrap w-full gap-2">
      {tags.map((tag, index) => (
        <Tag
          value={tag}
          key={index}
          active={isActive(tag)}
          tagPressed={(tag) => handleOnPress(tag)}
        />
      ))}
    </View>
  );
};

export default TagList;
