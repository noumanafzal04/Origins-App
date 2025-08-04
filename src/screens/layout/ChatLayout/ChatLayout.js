import React from 'react';
import {StyleSheet} from 'react-native';
import ChatHeader from "../../chats/ChatHeader";
import ChatNavigation from "../../chats/ChatNavigation";

const ChatLayout = ({navigation, children, userId, userInfo}) => {
    return (
        <>
            <ChatHeader navigation={navigation} userId={userId} userInfo={userInfo}/>
            {children}
            {/*<ChatNavigation navigation={navigation} />*/}
        </>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    image: {},


});

export default ChatLayout;