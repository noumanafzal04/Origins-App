import React from 'react';
import {Image, View, StyleSheet} from 'react-native';

const SmallLoader = () => {
    return (
        <View style={styles.loaderContainer}>
            <Image
                source={require('../../assets/loader/loader-black.gif')}
                resizeMode="cover"
                style={styles.loaderImage}
            />
        </View>

    );
};

const styles = StyleSheet.create({
    loaderContainer: {
        ...StyleSheet.absoluteFillObject, // Makes the loader cover the entire screen
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.75)', // Semi-transparent background
        zIndex: 1000, // Ensure it appears above other components
    },
    loaderImage: {
        width: 100,
        height: 100,
    },
});

export default SmallLoader;
