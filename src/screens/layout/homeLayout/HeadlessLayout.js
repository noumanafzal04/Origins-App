import React from 'react';
import {StyleSheet, View} from 'react-native';
import Header from "./Header";
import Footer from "./Footer";


const HeadlessLayout = ({navigation, children}) => {
    return (
        <View>

            {children}
            <Footer navigation={navigation}/>
        </View>
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    image: {},


});

export default HeadlessLayout;