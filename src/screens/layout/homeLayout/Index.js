import React from 'react';
import {StyleSheet} from 'react-native';
import Header from "./Header";
import Footer from "./Footer";


const Index = ({navigation, children}) => {
    return (
        <>
            <Header navigation={navigation}/>
            {children}
            <Footer navigation={navigation}/>
        </>
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    image: {},


});

export default Index;