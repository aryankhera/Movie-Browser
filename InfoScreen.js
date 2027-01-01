import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fetchDescription } from './api';

export default function InfoScreen({ route }) {
  const { imdbID, title, poster } = route.params;
  const [movie, setMovie] = useState(null);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError(false);
    setMovie(null);
    fetchDescription(imdbID, signal).then(
      result => { if (!signal.aborted) setMovie(result); },
      () => { if (!signal.aborted) setError(true); },
    );
    return () => controller.abort();
  }, [imdbID, retry]);

  const rating = Number(movie?.imdbRating);
  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container}>
        {poster && poster !== 'N/A' && (
          <Image source={{ uri: poster }} style={{ width: 300, height: 400, marginBottom: 10 }} />
        )}
        {error ? <>
          <Text style={styles.title}>Could not load details</Text>
          <Button title="Retry" onPress={() => setRetry(n => n + 1)} />
        </> : !movie ? <ActivityIndicator size="large" color="teal" /> : <>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>IMDb Rating: {movie.imdbRating}</Text>
          {Number.isFinite(rating) && (
            <View style={[styles.ratingIndicatorBack, styles.ratingIndicator]}>
              <View style={[styles.ratingIndicatorFront, { width: 10 * rating + '%' }]} />
            </View>
          )}
          <Text style={styles.description}>
            {Object.entries({ Type: 'Type', Genre: 'Genre', Actors: 'Cast', Director: 'Director', Plot: 'Plot' })
              .map(([key, label]) => (
                <Text key={key}>
                  <Text style={{ fontWeight: 'bold' }}>{label}: </Text>{movie[key]}{'\n'}
                </Text>
              ))}
          </Text>
        </>}
      </ScrollView>
    </View>
  );
}

const styles=StyleSheet.create({
    root:{
        display:"flex",
        flex:1,
        backgroundColor:"black"
    },
    container:{
        flexGrow:1,
        margin:10,
        alignItems:"center",
    },
    description:{
        fontSize:15,
        margin:15,
        alignSelf:"flex-start",
        color:"#d4cdcd",
        lineHeight:22
    },
    title:{
        fontSize:18,
        fontWeight:"bold",
        color:"#d4cdcd",
    },
    ratingIndicator:{
        alignSelf:"flex-start",
        flexDirection:"row",
        height:30,
        display:"flex",
    },

    ratingIndicatorBack:{
        width:"100%",
        backgroundColor:"#80a8a8",
        margin:15
    },
    ratingIndicatorFront:{
        alignItems:"center",
        justifyContent:"center",
        backgroundColor:"green",
    }

});
