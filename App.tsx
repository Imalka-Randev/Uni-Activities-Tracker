import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,     // Ensures the UI avoids notches and system UI areas on modern phones
  ScrollView,       // Provides a scrollable container for when list items exceed screen height
  StyleSheet,       // Native tool to generate optimized styles
  Text,             // Component for rendering strings
  View,             // Fundamental building block for layout (like a <div> in web dev)
  TouchableOpacity, // Wrapper that makes text/views clickable with visual feedback
  Platform,         // Detects the operating system (iOS vs Android)
  StatusBar,        // Access to the device status bar dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Database to persist data between app relaunches

// Import our custom UI components
import SubjectCardGPT from './src/components/SubjectCard';
import IcaCardGPT from './src/components/IcaCard';
import Mybutton from './src/components/Mybutton';

// --- STORAGE CONSTANTS ---
// Keys used to lookup data in AsyncStorage
const STORAGE_KEY = 'SUBJECT_IDS';     // Array of subject card IDs
const ICA_STORAGE_KEY = 'ICA_IDS';     // Array of ICA card IDs
const THEME_STORAGE_KEY = 'THEME_MODE';// Boolean storing dark/light mode preference

export default function App() {
  // --- STATE HOOKS ---
  // The 'Ids' arrays store unique strings like ['s1', 's2', 's3']. 
  // We use these IDs to map out and render exact quantities of Card components.
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [icaIds, setIcaIds] = useState<string[]>([]);
  
  // Controls whether the user is viewing the Attendance page or the ICA page
  const [currentPage, setCurrentPage] = useState<'attendance' | 'icas'>('attendance');
  
  // Theme state: false = Light Mode, true = Dark Mode
  const [themeInverted, setThemeInverted] = useState(false); 

  // --- DYNAMIC THEMING ---
  // Calculate specific colors on-the-fly based on the boolean theme state
  const backgroundColor = themeInverted ? '#FFFFFF' : '#0D0D0D';
  const textColor = themeInverted ? '#000000' : '#FFFFFF';
  const addColor = themeInverted ? '#007bff' : '#00FF26';
  const deleteColor = themeInverted ? '#dc3545' : 'red';

  // --- INITIALIZATION ---
  // useEffect with an empty dependency array [] runs exactly once when the App first starts up
  useEffect(() => {
    const loadSubjectsIcasAndTheme = async () => {
      try {
        // --- 1. Load Subject Card Configuration ---
        const storedSubjects = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedSubjects) {
          setSubjectIds(JSON.parse(storedSubjects)); // Restore previous cards if they exist
        } else {
          // First time launching app: seed it with 6 blank subjects
          const initialSubjects = ['s1', 's2', 's3', 's4', 's5', 's6'];
          setSubjectIds(initialSubjects);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialSubjects));
        }

        // --- 2. Load ICA Card Configuration ---
        const storedIcas = await AsyncStorage.getItem(ICA_STORAGE_KEY);
        if (storedIcas) {
          setIcaIds(JSON.parse(storedIcas)); // Restore previous cards
        } else {
          // First time launching app: seed it with 1 blank ICA card
          const initialIcas = ['ica1'];
          setIcaIds(initialIcas);
          await AsyncStorage.setItem(ICA_STORAGE_KEY, JSON.stringify(initialIcas));
        }

        // --- 3. Load Theme Configuration ---
        const storedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme) {
          setThemeInverted(JSON.parse(storedTheme)); 
        } else {
          setThemeInverted(false); // Default to dark mode
        }
      } catch (e) {
        console.error('Failed to load subjects, ICAs, or theme mode', e);
      }
    };
    loadSubjectsIcasAndTheme(); // Execute the async function
  }, []);

  // --- SAVING HELPERS ---
  // Functions to persist structural changes (like adding or removing a card) to storage
  const saveSubjects = async (ids: string[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) { console.error('Failed to save subjects', e); }
  };

  const saveIcas = async (ids: string[]) => {
    try {
      await AsyncStorage.setItem(ICA_STORAGE_KEY, JSON.stringify(ids));
    } catch (e) { console.error('Failed to save ICAs', e); }
  };

  const saveTheme = async (inverted: boolean) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(inverted));
    } catch (e) { console.error('Failed to save theme mode', e); }
  };

  // --- ACTIONS ---
  // Action to push a new unique ID to the array. React sees the new ID and renders a new blank card.
  const handleAddSubject = () => {
    const nextId = `s${subjectIds.length + 1}`;
    const updatedIds = [...subjectIds, nextId]; // Spread operator creates a fresh array
    setSubjectIds(updatedIds); // Update state to trigger UI re-render
    saveSubjects(updatedIds);  // Save configuration permanently
  };

  // Action to pop the last ID off the array. React removes the last card from the screen.
  const handleRemoveSubject = () => {
    if (subjectIds.length > 0) {
      const updatedIds = subjectIds.slice(0, -1); // Keep everything except the last element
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
    if (icaIds.length > 1) { // Prevents deleting the very last ICA card
      const updatedIds = icaIds.slice(0, -1);
      setIcaIds(updatedIds);
      saveIcas(updatedIds);
    }
  };

  // Action triggered by tapping the Header. Flips boolean and saves.
  const toggleTheme = () => {
    const newTheme = !themeInverted;
    setThemeInverted(newTheme);
    saveTheme(newTheme);
  };

  // --- RENDER UI ---
  return (
    // SafeAreaView handles the notch. The background color shifts dynamically here.
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      {/* ScrollView allows the content to extend off-screen and scroll vertically */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        
        {/* HEADER: Tap to toggle theme */}
        {/* activeOpacity={1} prevents the text from blinking/dimming when touched */}
        <TouchableOpacity onPress={toggleTheme} activeOpacity={1}>
          <Text style={[styles.header, { color: textColor }]}>University Activities</Text>
        </TouchableOpacity>

        {/* TOP NAVIGATION TABS */}
        <View style={[styles.row, styles.gap10]}>
          <View style={styles.flex1}>
            <Mybutton
              title="Attendance"
              height={40}
              borderRadius={50}
              fontSize={20}
              // Conditional styling to highlight which tab is active
              backgroundColor={currentPage === 'attendance' ? '#007bff' : backgroundColor}
              fontColor={currentPage === 'attendance' ? 'white' : textColor}
              onPress={() => setCurrentPage('attendance')} // Sets active tab state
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
              onPress={() => setCurrentPage('icas')}
            />
          </View>
        </View>

        {/* DYNAMIC PAGE CONTENT: Ternary operator acts as routing based on 'currentPage' */}
        {currentPage === 'attendance' ? (
          <>
            {/* Iterates through the array of IDs and renders a Subject Card for each one */}
            {/* React requires a unique 'key' when iterating over an array to manage DOM updates efficiently */}
            {subjectIds.map((id) => (
              <SubjectCardGPT key={id} id={id} />
            ))}
            
            {/* Add / Delete Buttons for Subject Cards */}
            <View style={styles.row2}>
              <Mybutton
                title="Delete"
                width={60}
                height={60}
                backgroundColor={deleteColor}
                borderRadius={60} // Matches width/height to make a perfect circle
                fontColor="white"
                onPress={handleRemoveSubject}
              />
              <Mybutton
                title="Add"
                width={60}
                height={60}
                borderRadius={60}
                backgroundColor={addColor}
                fontColor="white"
                onPress={handleAddSubject}
              />
            </View>
          </>
        ) : (
          <>
            {/* Same architecture, but rendering ICA Cards instead */}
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
                onPress={handleRemoveIca}
              />
              <Mybutton
                title="Add"
                width={60}
                height={60}
                borderRadius={60}
                backgroundColor={addColor}
                fontColor="white"
                onPress={handleAddIca}
              />
            </View>
          </>
        )}

        {/* FOOTER */}
        <Text style={[styles.footer, { color: textColor }]}>© Developed by Imalka Randev</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- STATIC STYLING ---
// Utilizing StyleSheet.create validates rules and optimizes them internally
const styles = StyleSheet.create({
  container: {
    flex: 1, // Tells container to take up entire screen height
    padding: 10,
    // SafeAreaView handles iOS natively, but Android needs explicit padding for the status bar
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 10 : 10,
  },
  scrollContainer: {
    padding: 10,
    paddingBottom: 30, // Extra padding at bottom so scrolling doesn't clip the footer
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center', // Centers text horizontally
  },
  footer: {
    fontSize: 18,
    marginTop: 25,
    marginBottom: 5,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row', // Aligns children horizontally (left to right) instead of default vertical column
    marginTop: 10,
    justifyContent: 'space-between', // Pushes child elements apart
    marginBottom: 10,
  },
  row2: {
    flexDirection: 'row',
    marginTop: 30,
    marginLeft: 5,
    justifyContent: 'space-around', // Distributes child elements evenly with space around them
  },
  gap10: {
    gap: 10, // Creates a 10-pixel space between flex children (the navigation buttons)
  },
  flex1: {
    flex: 1, // Ensures flex children take up equal width when placed in a flex-row
  },
});
