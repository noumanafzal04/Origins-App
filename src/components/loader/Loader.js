import React from 'react';
import {Image, StyleSheet, View,} from 'react-native';

const Loader = () => {
    return (
        <>
            <View style={styles.loaderContainer}>
                {/*<Image*/}
                {/*    source={require('../../assets/loader/loader-latest.gif')}*/}
                {/*    resizeMode="contain"*/}
                {/*    style={styles.loaderImage}*/}
                {/*/>*/}
            </View>

        </>
    );
};

const styles = StyleSheet.create({
    loaderContainer: {
        ...StyleSheet.absoluteFillObject, // Makes the loader cover the entire screen
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.10)', // Semi-transparent background
        zIndex: 1000, // Ensure it appears above other components
    },
    loaderImage: {
        width: 70,
        height: 70,
    },
});


export default Loader;
