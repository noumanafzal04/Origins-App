import React, {useContext, useEffect, useRef, useState} from "react";
import {StyleSheet, Text, View} from 'react-native';


const SinglePost = ({route}) => {

    const { slug } = route.params; // Get the slug from the route parameters

    return (
        <View style={[styles.container]}>
            <Text>Post Single {slug}</Text>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 30,
        backgroundColor: '#ffffff',
    },
    image: {},
    left: {
        flexDirection: 'row',
    },
    search: {
        flex: 1, // Takes 80% of the space
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical: 4,
        paddingHorizontal: 12
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },

});
export default SinglePost;
