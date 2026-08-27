import React from 'react';
import {
  TouchableOpacity, // A wrapper for making views respond properly to touches (creates a dimming effect when pressed)
  Text,             // A React Native component for displaying text
  StyleSheet,       // A utility to create style objects, similar to CSS
  ViewStyle,        // TypeScript type for View styles (helps ensure type safety)
  TextStyle,        // TypeScript type for Text styles
} from 'react-native';

// Define the shape of the properties (props) this component accepts.
// '?' indicates an optional property. By strictly defining types, TypeScript prevents bugs where wrong data types are passed.
type MybuttonProps = {
  title: string;              // The text displayed inside the button (Required)
  width?: number;             // Optional custom width
  height?: number;            // Optional custom height
  borderRadius?: number;      // Optional border radius for rounded corners
  borderColor?: string;       // Optional border color
  borderWidth?: number;       // Optional border width
  fontColor?: string;         // Optional text color
  fontSize?: number;          // Optional text size
  backgroundColor?: string;   // Optional background color
  onPress?: () => void;       // Optional function to execute when the button is pressed
};

// React Functional Component declaration using the defined props
const Mybutton: React.FC<MybuttonProps> = ({
  title, // Extracted from props
  width,
  height,
  borderRadius = 8,              // Default value: slightly rounded corners
  borderColor = 'transparent',   // Default value: no visible border color
  borderWidth = 0,               // Default value: no border thickness
  fontColor = '#fff',            // Default value: white text
  fontSize = 16,                 // Default value: 16px font size
  backgroundColor = '#007bff',   // Default value: a standard blue color
  onPress,                       // Function to call on press
}) => {
  // Construct dynamic styles for the button's outer container based on passed props
  const buttonStyle: ViewStyle = {
    width,
    height,
    borderRadius,
    borderColor,
    borderWidth,
    backgroundColor,
    justifyContent: 'center', // Aligns children (the text) vertically in the center
    alignItems: 'center',     // Aligns children (the text) horizontally in the center
  };

  // Construct dynamic styles for the button's text based on passed props
  const textStyle: TextStyle = {
    color: fontColor,
    fontSize,
  };

  return (
    // TouchableOpacity is used because it provides visual feedback (opacity change) when the user taps it.
    <TouchableOpacity
      style={[styles.baseButton, buttonStyle]} // Combines static base styles with dynamic props styles
      onPress={onPress}                        // Triggers the passed function when tapped
      activeOpacity={0.8}                      // Sets how transparent it becomes when pressed (0.8 = slightly dimmed)
    >
      <Text style={[styles.baseText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

// Static styles defined outside the component to prevent recreation on every render (improves performance)
const styles = StyleSheet.create({
  baseButton: {
    alignSelf: 'stretch', // Allows the button to expand to fill its container if no explicit width is provided
  },
  baseText: {
    fontWeight: 'bold',   // Makes the button text stand out
    textAlign: 'center',  // Ensures the text is centered horizontally if the text wraps
  },
});

export default Mybutton; // Exports the component so it can be imported and used in App.tsx
