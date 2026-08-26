import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SubjectCardGPT from './src/components/SubjectCard';
import IcaCardGPT from './src/components/IcaCard';
import Mybutton from './src/components/Mybutton';

const STORAGE_KEY = 'SUBJECT_IDS';
const ICA_STORAGE_KEY = 'ICA_IDS';
const THEME_STORAGE_KEY = 'THEME_MODE'; // Added key for theme mode

export default function App() {
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<'attendance' | 'icas'>('attendance');
  const [themeInverted, setThemeInverted] = useState(false); // Default to light mode
  const [icaIds, setIcaIds] = useState<string[]>([]);

  // Theme colors
  const backgroundColor = themeInverted ? '#FFFFFF' : '#0D0D0D';
  const textColor = themeInverted ? '#000000' : '#FFFFFF';
  const addColor = themeInverted ? '#007bff' : '#00FF26';
  const deleteColor = themeInverted ? '#dc3545' : 'red';

  // Load stored subject IDs, ICA IDs, and theme mode
  useEffect(() => {
    const loadSubjectsIcasAndTheme = async () => {
      try {
        // Load subjects
        const storedSubjects = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedSubjects) {
          setSubjectIds(JSON.parse(storedSubjects));
        } else {
          const initialSubjects = ['s1', 's2', 's3', 's4', 's5', 's6'];
          setSubjectIds(initialSubjects);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialSubjects));
        }

        // Load ICAs
        const storedIcas = await AsyncStorage.getItem(ICA_STORAGE_KEY);
        if (storedIcas) {
          setIcaIds(JSON.parse(storedIcas));
        } else {
          const initialIcas = ['ica1'];
          setIcaIds(initialIcas);
          await AsyncStorage.setItem(ICA_STORAGE_KEY, JSON.stringify(initialIcas));
        }

        // Load theme mode (light or dark)
        const storedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme) {
          setThemeInverted(JSON.parse(storedTheme)); // Set theme from AsyncStorage
        } else {
          // Default to light mode if no theme is stored
          setThemeInverted(false); // Light mode by default
        }
      } catch (e) {
        console.error('Failed to load subjects, ICAs, or theme mode', e);
      }
    };
    loadSubjectsIcasAndTheme();
  }, []);

  const saveSubjects = async (ids: string[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      console.error('Failed to save subjects', e);
    }
  };

  const saveIcas = async (ids: string[]) => {
    try {
      await AsyncStorage.setItem(ICA_STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      console.error('Failed to save ICAs', e);
    }
  };

  const saveTheme = async (inverted: boolean) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(inverted));
    } catch (e) {
      console.error('Failed to save theme mode', e);
    }
  };

  const handleAddSubject = () => {
    const nextId = `s${subjectIds.length + 1}`;
    const updatedIds = [...subjectIds, nextId];
    setSubjectIds(updatedIds);
    saveSubjects(updatedIds);
  };

  const handleRemoveSubject = () => {
    if (subjectIds.length > 0) {
      const updatedIds = subjectIds.slice(0, -1);
      setSubjectIds(updatedIds);
      saveSubjects(updatedIds);
    }
  };

  const handleAddIca = () => {
    const nextId = `ica${icaIds.length + 1}`;
    const updatedIds = [...icaIds, nextId];
    setIcaIds(updatedIds);
    saveIcas(updatedIds);
  };

  const handleRemoveIca = () => {
    if (icaIds.length > 1) {
      const updatedIds = icaIds.slice(0, -1);
      setIcaIds(updatedIds);
      saveIcas(updatedIds);
    }
  };

  // Toggle theme mode and save it
  const toggleTheme = () => {
    const newTheme = !themeInverted;
    setThemeInverted(newTheme);
    saveTheme(newTheme);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Tap to toggle theme */}
        <TouchableOpacity onPress={toggleTheme} activeOpacity={1}>
          <Text style={[styles.header, { color: textColor }]}>University Activities</Text>
        </TouchableOpacity>

        {/* Top Navigation Buttons - FIXED layout with no overlap */}
        <View style={[styles.row, styles.gap10]}>
          <View style={styles.flex1}>
            <Mybutton
              title="Attendance"
              height={40}
              borderRadius={50}
              fontSize={20}
              backgroundColor={currentPage === 'attendance' ? '#007bff' : backgroundColor}
              fontColor={currentPage === 'attendance' ? 'white' : textColor}
              borderColor="transparent"
              borderWidth={0}
              onPress={() => setCurrentPage('attendance')}
            />
          </View>
          <View style={styles.flex1}>
            <Mybutton
              title="ICA"
              height={40}
              fontSize={20}
              borderRadius={50}
              backgroundColor={currentPage === 'icas' ? '#007bff' : backgroundColor}
              fontColor={currentPage === 'icas' ? 'white' : textColor}
              borderColor="transparent"
              borderWidth={0}
              onPress={() => setCurrentPage('icas')}
            />
          </View>
        </View>

        {/* Render page content */}
        {currentPage === 'attendance' ? (
          <>
            {subjectIds.map((id) => (
              <SubjectCardGPT key={id} id={id} />
            ))}
            <View style={styles.row2}>
              <Mybutton
                title="Delete"
                width={60}
                height={60}
                backgroundColor={deleteColor}
                borderRadius={60}
                fontColor="white"
                borderWidth={0}
                onPress={handleRemoveSubject}
              />
              <Mybutton
                title="Add"
                width={60}
                height={60}
                borderRadius={60}
                backgroundColor={addColor}
                borderWidth={0}
                fontColor="white"
                onPress={handleAddSubject}
              />
            </View>
          </>
        ) : (
          <>
            {icaIds.map((id) => (
              <IcaCardGPT key={id} id={id} />
            ))}
            <View style={styles.row2}>
              <Mybutton
                title="Delete"
                width={60}
                height={60}
                backgroundColor={deleteColor}
                borderRadius={60}
                fontColor="white"
                borderWidth={0}
                onPress={handleRemoveIca}
              />
              <Mybutton
                title="Add"
                width={60}
                height={60}
                borderRadius={60}
                backgroundColor={addColor}
                borderWidth={0}
                fontColor="white"
                onPress={handleAddIca}
              />
            </View>
          </>
        )}

        <Text style={[styles.footer, { color: textColor }]}>© Developed by Imalka Randev</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,  // Reduced padding for the main container
  },
  scrollContainer: {
    padding: 10,  // Reduced padding for the scroll container
    paddingBottom: 30,  // Reduced bottom padding
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,  // Smaller bottom margin
    textAlign: 'center',
  },
  footer: {
    fontSize: 18,
    marginTop: 25,  // Reduced top margin
    marginBottom: 5,  // Reduced bottom margin
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    marginTop: 10,  // Reduced top margin
    justifyContent: 'space-between',
    marginBottom: 10,  // Reduced bottom margin between buttons
  },
  row2: {
    flexDirection: 'row',
    marginTop: 30,  // Reduced top margin
    marginLeft: 5,  // Reduced left margin
    justifyContent: 'space-around',
  },
  gap10: {
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
});
