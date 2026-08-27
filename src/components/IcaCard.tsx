import React, { useState, useEffect, useCallback } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Database to persist data on device
import DropDownPicker from 'react-native-dropdown-picker'; // A community package for dropdown menus

// Define the data structure saved to local storage so TypeScript can catch type errors
type ICAData = {
  subject: string;
  ICA1: number | null;
  ICA2: number | null;
  ICA3: number | null;
  finalIcaMark: number;
  subjectType: string;
};

// Component receives 'prop' which contains an 'id' string (e.g. 'ica1') to identify this specific card
const MyComponent = (prop: any) => {
  // --- STATE HOOKS ---
  // useState holds the data for this card. React updates the UI whenever these variables change.
  const [subject, setSubject] = useState('');
  const [ICA1, setICA1] = useState<number | null>(null);
  const [ICA2, setICA2] = useState<number | null>(null);
  const [ICA3, setICA3] = useState<number | null>(null);
  const [finalIcaMark, setFinalIcaMark] = useState(0);

  // Dropdown specific state
  const [subjectType, setSubjectType] = useState<string>('Theory'); // Default to Theory
  const [open, setOpen] = useState(false); // Tracks whether the dropdown menu is open or closed
  const [items, setItems] = useState([     // The list of options available in the dropdown
    { label: 'Theory', value: 'Theory' },
    { label: 'Practical', value: 'Practical' },
  ]);

  // --- DATA LOADING ---
  // useCallback prevents this function from being unnecessarily recreated every render.
  const loadData = useCallback(async () => {
    if (prop.id) {
      try {
        // Asynchronously retrieve the saved string using a unique key derived from the prop.id
        const data = await AsyncStorage.getItem(`subject-data-${prop.id}`);
        if (data !== null) {
          const parsed: ICAData = JSON.parse(data); // Convert JSON string back to a typed JS Object
          // Populate state with saved data
          setSubject(parsed.subject);
          setICA1(parsed.ICA1);
          setICA2(parsed.ICA2);
          setICA3(parsed.ICA3);
          setFinalIcaMark(parsed.finalIcaMark);
          setSubjectType(parsed.subjectType || 'Theory'); // Fallback to Theory if not defined
        }
      } catch (e) {
        console.error('Failed to load data', e);
      }
    }
  }, [prop.id]);

  // useEffect calls loadData once when the component is initially mounted.
  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- DATA SAVING ---
  // Helper function to stringify state and save it locally.
  const saveData = async (
    s: string,
    i1: number | null,
    i2: number | null,
    i3: number | null,
    final: number,
    type: string
  ) => {
    if (prop.id) {
      const data: ICAData = { subject: s, ICA1: i1, ICA2: i2, ICA3: i3, finalIcaMark: final, subjectType: type };
      try {
        await AsyncStorage.setItem(`subject-data-${prop.id}`, JSON.stringify(data));
      } catch (e) {
        console.error('Failed to save data', e);
      }
    }
  };

  // --- BUSINESS LOGIC ---
  // Determines the best 2 ICAs out of 3, and calculates a percentage mark out of 30 or 40.
  const calculateFinalICA = (values: number[], type: string) => {
    // 1. Remove nulls/NaNs (unentered ICAs), 2. Sort descending so highest marks are first
    const validMarks = values.filter((v) => !isNaN(v)).sort((a, b) => b - a);
    const top1 = validMarks[0] || 0; // Highest score
    const top2 = validMarks[1] || 0; // Second highest score
    
    // Theory gets marked out of 30 (15 base per top score), Practical gets marked out of 40 (20 base)
    const base = type === 'Practical' ? 20 : 15;
    
    // Formula: sum of best 2 out of 100, multiplied by the base (giving a result out of base * 2)
    return ((top1 + top2) / 100) * base;
  };

  // Event handler for typing into any of the 3 ICA input fields
  const handleMarkChange = (
    value: string,
    setFunc: React.Dispatch<React.SetStateAction<number | null>>, // The specific state setter (e.g. setICA1)
    field: 'ICA1' | 'ICA2' | 'ICA3' // Identifies which field is being updated
  ) => {
    const num = parseInt(value, 10) || 0; // Convert string to number safely
    setFunc(num); // Immediately update local state so the input UI reflects the typed number

    // Create a temporary object to hold the most up-to-date marks for calculation
    const updated = {
      ICA1: field === 'ICA1' ? num : ICA1 ?? 0,
      ICA2: field === 'ICA2' ? num : ICA2 ?? 0,
      ICA3: field === 'ICA3' ? num : ICA3 ?? 0,
    };

    // Recalculate based on newest data and save
    const finalMark = calculateFinalICA([updated.ICA1, updated.ICA2, updated.ICA3], subjectType);
    setFinalIcaMark(finalMark);
    saveData(subject, updated.ICA1, updated.ICA2, updated.ICA3, finalMark, subjectType);
  };

  // Event handler when the dropdown type changes
  const handleSubjectTypeChange = (value: string | null) => {
    const newType = value || 'Theory';
    setSubjectType(newType); // Update UI state
    // Recalculate marks because the 'base' multiplier changed between Theory/Practical
    const finalMark = calculateFinalICA([ICA1 ?? 0, ICA2 ?? 0, ICA3 ?? 0], newType);
    setFinalIcaMark(finalMark);
    saveData(subject, ICA1, ICA2, ICA3, finalMark, newType);
  };

  // --- UI RENDERING ---
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        {/* Subject Name Input */}
        <TextInput
          style={styles.input}
          placeholder="Subject"
          value={subject}
          onChangeText={(text) => {
            setSubject(text);
            saveData(text, ICA1, ICA2, ICA3, finalIcaMark, subjectType);
          }}
        />
        {/* Type Selection Dropdown (Theory vs Practical) */}
        <DropDownPicker
          items={items}
          open={open}
          value={subjectType}
          setOpen={setOpen}
          setItems={setItems}
          // Complicated setValue because DropdownPicker provides either a direct value or a callback containing the old value
          setValue={(cb) => handleSubjectTypeChange(typeof cb === 'function' ? cb(subjectType) : cb)}
          style={styles.dropdown}
          textStyle={styles.dropdownText}
          containerStyle={styles.dropdownContainer}
          dropDownContainerStyle={styles.dropDownContainer}
        />
      </View>

      {/* Row containing all three ICA text inputs */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.inputSmall}
          placeholder="ICA 1"
          keyboardType="numeric" // Ensure number keyboard is used
          value={ICA1 !== null ? ICA1.toString() : ''}
          onChangeText={(value) => handleMarkChange(value, setICA1, 'ICA1')}
        />
        <TextInput
          style={styles.inputSmall}
          placeholder="ICA 2"
          keyboardType="numeric"
          value={ICA2 !== null ? ICA2.toString() : ''}
          onChangeText={(value) => handleMarkChange(value, setICA2, 'ICA2')}
        />
        <TextInput
          style={styles.inputSmall}
          placeholder="ICA 3"
          keyboardType="numeric"
          value={ICA3 !== null ? ICA3.toString() : ''}
          onChangeText={(value) => handleMarkChange(value, setICA3, 'ICA3')}
        />
      </View>

      {/* Footer Text displaying the live calculated result */}
      <Text style={styles.text}>
        Final ICA Mark ({subjectType === 'Practical' ? 'out of 40' : 'out of 30'}):{' '}
        {finalIcaMark.toFixed(2)} {/* Formats the number to always show 2 decimal places */}
      </Text>
    </View>
  );
};

// --- STYLING ---
const styles = StyleSheet.create({
  box: {
    backgroundColor: '#175A8E',
    marginTop: 35,
    padding: 10,
    borderRadius: 15,
  },
  input: {
    backgroundColor: 'white',
    flex: 1, // Tells input to take up all available horizontal space (pushing dropdown to edge)
    height: 40,
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
  },
  inputRow: {
    flexDirection: 'row', // Places the 3 inputs side-by-side horizontally
    justifyContent: 'space-between',
    marginTop: 15,
    paddingHorizontal: 5,
  },
  inputSmall: {
    backgroundColor: 'white',
    flex: 1,
    height: 40,
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
    marginHorizontal: 5,
  },
  row: {
    flexDirection: 'row', // Places Subject Input and Dropdown side-by-side
    alignItems: 'center',
  },
  dropdown: {
    height: 30,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  dropdownText: {
    fontSize: 17,
  },
  dropdownContainer: {
    width: 120, // Strict width so it doesn't squish the subject input too much
    marginLeft: 10,
  },
  dropDownContainer: {
    width: 120,
    marginTop: 10,
  },
  text: {
    color: '#fff',
    fontSize: 20,
    textAlign: 'center',
    marginTop: 15,
  },
});

export default MyComponent;
