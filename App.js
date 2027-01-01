import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Button, FlatList, Image, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { searchMovies } from './api';
import InfoScreen from './InfoScreen';

function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const query = search.trim();

  useEffect(() => {
    setMovies([]);
    setError(false);
    setLoading(Boolean(query));
    if (!query) return;

    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const results = await searchMovies(query, signal);
        if (!signal.aborted) setMovies(results);
      } catch {
        if (!signal.aborted) setError(true);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, retry]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search</Text>
      <TextInput
        placeholder="Enter a movie name"
        onChangeText={setSearch}
        value={search}
        style={styles.input}
      />
      {loading && <ActivityIndicator size="large" color="teal" />}
      {error && <>
        <Text>Network Error</Text>
        <Button title="Retry" onPress={() => setRetry(n => n + 1)} />
      </>}
      <FlatList
        data={movies}
        style={{ width: '100%' }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.flatList}
        keyExtractor={movie => movie.imdbID}
        renderItem={({ item: { imdbID, Poster, Title } }) => (
          <TouchableOpacity
            style={styles.tile}
            onPress={() => navigation.navigate('info', { imdbID, poster: Poster, title: Title })}
          >
            {Poster && Poster !== 'N/A' && (
              <Image source={{ uri: Poster }} style={{ width: 75, height: 100 }} />
            )}
            <View style={styles.tileTextView}>
              <Text style={styles.tileText}>{Title}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{
        headerTintColor: 'white',
        headerStyle: { backgroundColor: 'teal' },
      }}>
        <Stack.Screen name="home" component={HomeScreen} options={{ title: 'Movie Browser' }} />
        <Stack.Screen name="info" component={InfoScreen} options={({ route: { params } }) => ({
          title: params.title.length > 25 ? 'Details' : params.title,
        })} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    display:"flex",
  },
  title:{
    fontSize:30,
    fontWeight:"bold",
    margin:15,
    alignSelf:"flex-start"

  },
  input:{
    width:"80%",
    borderColor:"teal",
    borderWidth:1,
    margin:15,
    padding:10,
    borderRadius:10
  },
  tile:{
    flexDirection:"row",
    width:"85%",
    padding:10,
    margin:10,
    justifyContent:"flex-start",
  },
  tileText:{
    flexWrap:"wrap",
    fontSize:14,

  },
  tileTextView:{
    flexShrink:1,
    justifyContent:"flex-start",
    padding:10,
    alignSelf:"center"
  },
  flatList:{
    paddingBottom:80,
    justifyContent:"flex-start",
  }
});
