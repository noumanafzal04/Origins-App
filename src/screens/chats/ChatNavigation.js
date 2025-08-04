import React, {useContext,useState} from "react";
import {Alert, Image, StyleSheet, TextInput, TouchableOpacity , View} from 'react-native';
import appStyle from "../../styles/StyleSheet";

const ChatNavigation = ({navigation}) => {


    return (
        <View style={[
            appStyle.dFlex,
            appStyle.JustifyContentBetween,
            appStyle.alignItemCenter,
            appStyle.px20,
            appStyle.bgChatNavigation,

        ]}>

            <View style={[
                appStyle.dFlex,
                appStyle.JustifyContentBetween,
                appStyle.alignItemCenter,
            ]}>
                <TouchableOpacity activeOpacity={1}>
                    <Image
                        source={require('../../assets/images/attach.png')}
                        style={[styles.icon, appStyle.mx10]}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
                <TouchableOpacity>
                    <Image
                        source={require('../../assets/images/camera.png')}
                        style={[styles.icon]}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
            </View>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Write your message"
                    keyboardType="default"
                    autoCapitalize="none"
                />
                <TouchableOpacity
                    style={styles.sendButton}
                >
                    <Image
                        source={require('../../assets/images/Send.png')}
                        style={[{width: 40, height: 40,marginRight:-10}]}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '73%',
        borderBottomWidth: 1,
        borderBottomColor: 'black',
        borderWidth: 1.5,
        borderRadius: 10,
        borderColor: '#D5D5D5'
    },
    input: {
        flex: 1,
        height: 45,
        marginRight: 10,
        paddingLeft: 15

    },
    sendButton: {
        paddingRight: 15
    },
    sendButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    icon:{
        height:30,
        width:30
    },

});

export default ChatNavigation;