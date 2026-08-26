import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, TextInput, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MyComponent = (prop: any) => {
  const [attendance, setAttendance] = useState<number | null>(null);
  const [lectures, setLectures] = useState<number | null>(null);
  const [subject, setSubject] = useState('');
  const [attendancePercentage, setAttendPresentage] = useState(0);

  // Load from AsyncStorage
  const loadData = useCallback(async () => {
    if (prop.id) {
      try {
        const data = await AsyncStorage.getItem(`subject-data-${prop.id}`);
        if (data !== null) {
          const parsed = JSON.parse(data);
          setSubject(parsed.subject);
          setAttendance(parsed.attendance);
          setLectures(parsed.lectures);
          setAttendPresentage(parsed.attendancePercentage);
        }
      } catch (e) {
        console.error('Failed to load data', e);
      }
    }
  }, [prop.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Save to AsyncStorage
  const saveData = async (s: string, a: number | null, l: number | null, p: number) => {
    if (prop.id) {
      const data = { subject: s, attendance: a, lectures: l, attendancePercentage: p };
      try {
        await AsyncStorage.setItem(`subject-data-${prop.id}`, JSON.stringify(data));
      } catch (e) {
        console.error('Failed to save data', e);
      }
    }
  };

  function Calculate(A: number | null, L: number | null) {
    if (A != null && L != null && L !== 0) {
      const percentage = (A / L) * 100;
      setAttendPresentage(percentage);
      saveData(subject, A, L, percentage);
    } else {
      setAttendPresentage(0);
      saveData(subject, A, L, 0);
    }
  }

  return (
    <View style={styles.box}>
      <View style={styles.contentRow}>
        <View style={styles.textInputsContainer}>
          <TextInput
            style={[styles.input, styles.inputSubjectWidth]} // Subject takes 100% width of the container
            placeholder="Subject"
            value={subject}
            onChangeText={text => {
              setSubject(text);
              saveData(text, attendance, lectures, attendancePercentage);
            }}
          />
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.inputSmall, styles.inputSmallWidth]} // Attendance takes 45% of available width
              placeholder="Attendance"
              keyboardType="numeric"
              value={attendance !== null ? attendance.toString() : ''}
              onChangeText={num => {
                const a = parseInt(num, 10) || 0;
                setAttendance(a);
                Calculate(a, lectures);
              }}
            />
            <TextInput
              style={[styles.inputSmall, styles.inputLectures]} // Lectures takes 45% width with a margin to separate them
              placeholder="Lectures"
              keyboardType="numeric"
              value={lectures !== null ? lectures.toString() : ''}
              onChangeText={num => {
                const l = parseInt(num, 10) || 0;
                setLectures(l);
                Calculate(attendance, l);
              }}
            />
          </View>
        </View>

        {/* Circle Container */}
        <View style={styles.circleContainer}>
          <View
            style={[styles.circle2, attendancePercentage >= 80 ? styles.circle2Green : styles.circle2Red]}
          />
          <View style={styles.circle}>
            <CText s={30} t={attendancePercentage?.toFixed()} />
          </View>
        </View>
      </View>
    </View>
  );
};

function CText(props: any) {
  return <Text style={{ fontSize: props.s }}>{props.t}%</Text>;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#175A8E',
    marginTop: 35,
    padding: 10,
    borderRadius: 15,
    flexDirection: 'row', // Ensure the content is aligned horizontally
    alignItems: 'center', // Align items to center vertically
    paddingRight: 20, // Some padding to ensure space for the circle on the right
    flexWrap: 'wrap', // Allow wrapping if the content is too wide
  },
  contentRow: {
    flexDirection: 'row', // Horizontally arrange inputs and circle
    alignItems: 'center', // Align inputs and circle at the center
    justifyContent: 'space-between', // Space between inputs and circle
    flex: 1,
  },
  textInputsContainer: {
    flex: 1, // Allow the text input container to take available space
    marginRight: 15, // Ensure there's space between the input and circle container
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
    marginLeft: 5,  // Fixed 5px space between input and circle container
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
    position: 'absolute',
  },
  circle2Green: {
    backgroundColor: '#00FF26',
  },
  circle2Red: {
    backgroundColor: 'red',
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
