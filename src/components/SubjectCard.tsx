import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, TextInput, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Used for persisting data locally on the device

// The component receives 'prop' which contains an 'id' string (e.g., 's1', 's2') to uniquely identify this specific card.
const MyComponent = (prop: any) => {
  // --- STATE HOOKS ---
  // useState is used to manage local state within this component. When state changes, the component re-renders.
  const [attendance, setAttendance] = useState<number | null>(null); // Stores the number of attended lectures
  const [lectures, setLectures] = useState<number | null>(null);     // Stores the total number of lectures held
  const [subject, setSubject] = useState('');                        // Stores the name of the subject
  const [attendancePercentage, setAttendPresentage] = useState(0);   // Stores the calculated attendance percentage

  // --- DATA LOADING ---
  // useCallback memoizes the function so it isn't recreated on every render, preventing unnecessary re-renders in useEffect.
  const loadData = useCallback(async () => {
    if (prop.id) { // Only attempt to load if a unique ID is provided
      try {
        // Fetch the stored stringified JSON data for this specific card ID from local storage
        const data = await AsyncStorage.getItem(`subject-data-${prop.id}`);
        if (data !== null) {
          const parsed = JSON.parse(data); // Convert the string back into a JavaScript object
          // Update the component's state with the loaded data
          setSubject(parsed.subject);
          setAttendance(parsed.attendance);
          setLectures(parsed.lectures);
          setAttendPresentage(parsed.attendancePercentage);
        }
      } catch (e) {
        console.error('Failed to load data', e); // Error handling if storage read fails
      }
    }
  }, [prop.id]); // The function will only be recreated if prop.id changes

  // useEffect runs side effects. In this case, it calls loadData() once when the component is first mounted to the screen.
  useEffect(() => {
    loadData();
  }, [loadData]); // Dependency array: ensures it re-runs if the loadData reference changes

  // --- DATA SAVING ---
  // A helper function to save the current state to AsyncStorage whenever it changes.
  const saveData = async (s: string, a: number | null, l: number | null, p: number) => {
    if (prop.id) {
      // Group the data into an object to save it as a single JSON string
      const data = { subject: s, attendance: a, lectures: l, attendancePercentage: p };
      try {
        // Save to device storage using a unique key based on the component's ID
        await AsyncStorage.setItem(`subject-data-${prop.id}`, JSON.stringify(data));
      } catch (e) {
        console.error('Failed to save data', e); // Error handling if storage write fails
      }
    }
  };

  // --- BUSINESS LOGIC ---
  // Calculates the attendance percentage and triggers a save.
  function Calculate(A: number | null, L: number | null) {
    if (A != null && L != null && L !== 0) { // Ensure inputs exist and prevent division by zero
      const percentage = (A / L) * 100; // Math logic for percentage
      setAttendPresentage(percentage);  // Update state to trigger UI re-render
      saveData(subject, A, L, percentage); // Save the new calculation to storage
    } else {
      // Fallback if inputs are cleared or invalid
      setAttendPresentage(0);
      saveData(subject, A, L, 0);
    }
  }

  // --- UI RENDERING ---
  return (
    <View style={styles.box}>
      <View style={styles.contentRow}>
        <View style={styles.textInputsContainer}>
          {/* Subject Name Input */}
          <TextInput
            style={[styles.input, styles.inputSubjectWidth]} // Applies base styling plus full-width styling
            placeholder="Subject"
            value={subject} // Binds the input value to the 'subject' state
            onChangeText={text => { // Triggered on every keystroke
              setSubject(text); // Update state with typed text
              saveData(text, attendance, lectures, attendancePercentage); // Immediately save new name to storage
            }}
          />
          <View style={styles.inputRow}>
            {/* Attended Lectures Input */}
            <TextInput
              style={[styles.inputSmall, styles.inputSmallWidth]}
              placeholder="Attendance"
              keyboardType="numeric" // Opens the number pad instead of standard keyboard
              value={attendance !== null ? attendance.toString() : ''} // Convert number to string for TextInput
              onChangeText={num => {
                const a = parseInt(num, 10) || 0; // Convert string to base-10 integer, default to 0 if NaN
                setAttendance(a); // Update attendance state
                Calculate(a, lectures); // Recalculate percentage based on new attendance
              }}
            />
            {/* Total Lectures Input */}
            <TextInput
              style={[styles.inputSmall, styles.inputLectures]}
              placeholder="Lectures"
              keyboardType="numeric"
              value={lectures !== null ? lectures.toString() : ''}
              onChangeText={num => {
                const l = parseInt(num, 10) || 0;
                setLectures(l);
                Calculate(attendance, l); // Recalculate percentage based on new total lectures
              }}
            />
          </View>
        </View>

        {/* --- PERCENTAGE CIRCLE INDICATOR --- */}
        <View style={styles.circleContainer}>
          {/* Background colored circle: Green if >= 80%, Red if < 80% */}
          <View
            style={[styles.circle2, attendancePercentage >= 80 ? styles.circle2Green : styles.circle2Red]}
          />
          {/* Inner circle holding the text */}
          <View style={styles.circle}>
            {/* Custom CText component used to format the percentage string */}
            <CText s={30} t={attendancePercentage?.toFixed()} /> 
          </View>
        </View>
      </View>
    </View>
  );
};

// Custom minimal text component to render the percentage string
function CText(props: any) {
  return <Text style={{ fontSize: props.s }}>{props.t}%</Text>;
}

// Static styling to keep render logic clean and performant
const styles = StyleSheet.create({
  box: {
    backgroundColor: '#175A8E',
    marginTop: 35,
    padding: 10,
    borderRadius: 15,
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingRight: 20, 
    flexWrap: 'wrap', 
  },
  contentRow: {
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    flex: 1,
  },
  textInputsContainer: {
    flex: 1, 
    marginRight: 15, 
  },
  input: {
    backgroundColor: '#00D4FF',
    height: 40,
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  inputSmall: {
    backgroundColor: '#00D4FF',
    height: 40,
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
    marginRight: '5%',
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,  
  },
  circle: {
    width: 100,
    height: 100,
    alignItems: 'center',
    backgroundColor: '#00D4FF',
    borderRadius: 50,
    justifyContent: 'center',
  },
  circle2: {
    width: 120,
    height: 120,
    alignItems: 'center',
    borderRadius: 60,
    position: 'absolute', // Positioned absolutely behind the inner circle to create a border effect
  },
  circle2Green: {
    backgroundColor: '#00FF26', // Bright green for good attendance
  },
  circle2Red: {
    backgroundColor: 'red', // Red for poor attendance
  },
  inputSubjectWidth: {
    width: '100%',
  },
  inputSmallWidth: {
    width: '45%',
  },
  inputLectures: {
    width: '45%',
    marginLeft: '5%',
  },
});

export default MyComponent;
