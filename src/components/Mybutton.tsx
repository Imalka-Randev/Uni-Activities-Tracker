import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';

type MybuttonProps = {
  title: string;
  width?: number;
  height?: number;
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  fontColor?: string;
  fontSize?: number;
  backgroundColor?: string;
  onPress?: () => void;
};

const Mybutton: React.FC<MybuttonProps> = ({
  title,
  width,
  height,
  borderRadius = 8,
  borderColor = 'transparent',
  borderWidth = 0,
  fontColor = '#fff',
  fontSize = 16,
  backgroundColor = '#007bff',
  onPress,
}) => {
  const buttonStyle: ViewStyle = {
    width,
    height,
    borderRadius,
    borderColor,
    borderWidth,
    backgroundColor,
    justifyContent: 'center',
    alignItems: 'center',
  };

  const textStyle: TextStyle = {
    color: fontColor,
    fontSize,
  };

  return (
    <TouchableOpacity
      style={[styles.baseButton, buttonStyle]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.baseText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    alignSelf: 'stretch', // allows it to grow inside a flex container if needed
  },
  baseText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default Mybutton;
