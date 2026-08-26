import React, { useState, useEffect, useCallback } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DropDownPicker from 'react-native-dropdown-picker';

type ICAData = {
  subject: string;
  ICA1: number | null;
  ICA2: number | null;
  ICA3: number | null;
  finalIcaMark: number;
  subjectType: string;
};


const MyComponent = (prop: any) => {
  const [subject, setSubject] = useState('');
  const [ICA1, setICA1] = useState<number | null>(null);
  const [ICA2, setICA2] = useState<number | null>(null);
  const [ICA3, setICA3] = useState<number | null>(null);
  const [finalIcaMark, setFinalIcaMark] = useState(0);

  const [subjectType, setSubjectType] = useState<string>('Theory');
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([
    { label: 'Theory', value: 'Theory' },
    { label: 'Practical', value: 'Practical' },
  ]);

  const loadData = useCallback(async () => {
    if (prop.id) {
      try {
        const data = await AsyncStorage.getItem(`subject-data-${prop.id}`);
        if (data !== null) {
          const parsed: ICAData = JSON.parse(data);
          setSubject(parsed.subject);
          setICA1(parsed.ICA1);
          setICA2(parsed.ICA2);
          setICA3(parsed.ICA3);
          setFinalIcaMark(parsed.finalIcaMark);
          setSubjectType(parsed.subjectType || 'Theory');
        }
      } catch (e) {
        console.error('Failed to load data', e);
      }
    }
  }, [prop.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  const calculateFinalICA = (values: number[], type: string) => {
    const validMarks = values.filter((v) => !isNaN(v)).sort((a, b) => b - a);
    const top1 = validMarks[0] || 0;
    const top2 = validMarks[1] || 0;
    const base = type === 'Practical' ? 20 : 15;
    return ((top1 + top2) / 100) * base;
  };

  const handleMarkChange = (
    value: string,
    setFunc: React.Dispatch<React.SetStateAction<number | null>>,
    field: 'ICA1' | 'ICA2' | 'ICA3'
  ) => {
    const num = parseInt(value, 10) || 0;
    setFunc(num);

    const updated = {
      ICA1: field === 'ICA1' ? num : ICA1 ?? 0,
      ICA2: field === 'ICA2' ? num : ICA2 ?? 0,
      ICA3: field === 'ICA3' ? num : ICA3 ?? 0,
    };

    const finalMark = calculateFinalICA([updated.ICA1, updated.ICA2, updated.ICA3], subjectType);
    setFinalIcaMark(finalMark);
    saveData(subject, updated.ICA1, updated.ICA2, updated.ICA3, finalMark, subjectType);
  };

  const handleSubjectTypeChange = (value: string | null) => {
    const newType = value || 'Theory';
    setSubjectType(newType);
    const finalMark = calculateFinalICA([ICA1 ?? 0, ICA2 ?? 0, ICA3 ?? 0], newType);
    setFinalIcaMark(finalMark);
    saveData(subject, ICA1, ICA2, ICA3, finalMark, newType);
  };

  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Subject"
          value={subject}
          onChangeText={(text) => {
            setSubject(text);
            saveData(text, ICA1, ICA2, ICA3, finalIcaMark, subjectType);
          }}
        />
        <DropDownPicker
          items={items}
          open={open}
          value={subjectType}
          setOpen={setOpen}
          setItems={setItems}
          setValue={(cb) => handleSubjectTypeChange(typeof cb === 'function' ? cb(subjectType) : cb)}
          style={styles.dropdown} // Apply height to dropdown here
          textStyle={styles.dropdownText}
          containerStyle={styles.dropdownContainer} // Width of the dropdown container
          dropDownContainerStyle={styles.dropDownContainer} // Dropdown list appearance
        />
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.inputSmall}
          placeholder="ICA 1"
          keyboardType="numeric"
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

      <Text style={styles.text}>
        Final ICA Mark ({subjectType === 'Practical' ? 'out of 40' : 'out of 30'}):{' '}
        {finalIcaMark.toFixed(2)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#175A8E',
    marginTop: 35,
    padding: 10,
    borderRadius: 15,
  },
  input: {
    backgroundColor: 'white',
    flex: 1,
    height: 40, // Matching the height with the input fields
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingHorizontal: 5,
  },
  inputSmall: {
    backgroundColor: 'white',
    flex: 1,
    height: 40, // Matching the height with the input fields
    borderRadius: 10,
    color: 'black',
    paddingLeft: 10,
    marginHorizontal: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdown: {
    height: 30, // Set height of dropdown to 40 (same as input)
    borderRadius: 10,
    backgroundColor: '#f0f0f0', // Light background for the dropdown
  },
  dropdownText: {
    fontSize: 17,
  },
  dropdownContainer: {
    width: 120, // Set the width of the container
    marginLeft: 10,
  },
  dropDownContainer: {
    width: 120,  // Set the width of the dropdown list
    marginTop: 10, // Slight margin from the dropdown button
  },
  text: {
    color: '#fff',
    fontSize: 20,
    textAlign: 'center',
    marginTop: 15,
  },
});

export default MyComponent;
