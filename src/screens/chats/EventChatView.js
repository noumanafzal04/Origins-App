import React, {useContext, useEffect, useRef, useState} from 'react';
import {Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import ChatLayout from '../../screens/layout/ChatLayout/ChatLayout';
import {useFocusEffect} from '@react-navigation/native';
import {BASE_URL, SITE_URL} from '../../config';
import axios from 'axios';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import NavigationService from "../../navigation/NavigationService";

const EventChatView = ({navigation, route}) => {
    const {eventId, userInfo} = route.params;
    const [errors, setErrors] = useState({});
    const [eventChat, setEventChat] = useState([]);
    const [message, setMessage] = useState('');
    const [eventDetails, setEventDetails] = useState({});
    const [isSend, setIsSend] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const scrollViewRef = useRef(null);


    // useFocusEffect(React.useCallback(() => {
    //     getEventChat();
    // }, [userInfo, isSend]));


    useFocusEffect(
        React.useCallback(() => {
            getEventChat();
            const interval = setInterval(() => {
                getEventChat();
            }, 2000);

            return () => clearInterval(interval);
        }, [userInfo, isSend])
    );

    useEffect(() => {
        eventDetail();
    }, [eventId]);


    const handleScroll = ({ nativeEvent }) => {
        const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
        const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;
        setIsAtBottom(isAtBottom);
    };

    useEffect(() => {
        if (scrollViewRef.current && (isAtBottom || isSend)) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    }, [eventChat, isSend]);


    const getEventChat = async () => {
        setIsSend(false);
        try {
            const response = await fetch(`${BASE_URL}/eventChat/getMessagesByEventId/${eventId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setEventChat(result.data);
                    // setIsLoading(false);
                }
            }
        } catch (error) {
            // setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const eventDetail = async () => {
        try {
            const response = await fetch(BASE_URL + `/event/get/${eventId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                // console.log(result)
                if (result && result.data[0]) {
                    setEventDetails(result.data[0]);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };

    const handleMessageSend = (eventId) => {
        let newErrors = {};

        if (!message.trim()) {
            newErrors.message = 'Message is required';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            // setIsSend(false);
            setMessage('');
            const formData = new FormData();
            formData.append('event_id', eventId);
            formData.append('message', message);
            axios
                .post(
                    `${BASE_URL}/eventChat/store`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async (res) => {
                    if (res.status === 200 && res.data.success) {
                        console.log('Message Sent Successfully...');
                        setIsSend(true);
                        setMessage('');
                        setTimeout(() => {
                            setIsSend(false);
                        }, 2000);
                    }
                })
                .catch((error) => {
                    if (error.response && (error.response.status === 401)) {
                        console.log(error.response);
                    } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                        if (error.response.data && error.response.data.errors) {
                            const responseResult = error.response.data.errors;
                            const errorMessages = Object.values(responseResult).flatMap((messages) => messages);
                            console.log('errorMessages 1 ');
                            // openErrorModal(errorMessages.join('\n'));
                        } else {
                            console.log('errorMessages 2 ');
                            // openErrorModal(error.response.data.message);
                        }
                    } else {
                        console.log('Something went wrong please try again.!');
                        // openErrorModal('Something went wrong please try again.!');
                    }
                });
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const formattedMonth = (date.getMonth() + 1).toString().padStart(2, '0');
        const formattedDay = date.getDate().toString().padStart(2, '0');
        const formattedYear = date.getFullYear().toString();
        return `${formattedMonth}/${formattedDay}/${formattedYear}`;
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${hours}:${minutes} ${ampm}`;
    };

    const formatMessageDate = (createdAt) => {
        const messageDate = new Date(createdAt);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Compare message date with today and yesterday
        if (isSameDate(messageDate, today)) {
            // If message is from today, show time
            return formatMessageTime(messageDate);
        } else if (isSameDate(messageDate, yesterday)) {
            // If message is from yesterday, show "Yesterday" with time
            return `Yesterday ${formatMessageTime(messageDate)}`;
        } else {
            // Otherwise, show full date
            return messageDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    };
    const formatMessageTime = (createdAt) => {
        const messageDate = new Date(createdAt);

        const formatAMPM = (date) => {
            const hours = date.getHours();
            const minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
            const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
            return `${formattedHours}:${formattedMinutes} ${ampm}`;
        };

        return formatAMPM(messageDate);
    };

    const isSameDate = (date1, date2) => {
        return date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate();
    };


    const startDate = eventDetails.start_time ? formatDate(eventDetails.start_time) : '';
    const startTime = eventDetails.start_time ? formatTime(eventDetails.start_time) : '';
    const endTime = eventDetails.end_time ? formatTime(eventDetails.end_time) : '';


    return (
        <>
            <View style={[appStyle.dFlex, appStyle.alignItemCenter, appStyle.px20, appStyle.ps15
                , {
                    paddingTop: Platform.OS === 'ios' ? 55 : 15,
                    backgroundColor:  '#ffffff'
                }
            ]}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => NavigationService.navigate('EventDetail', {eventId: eventId})}
                >
                    <Image
                        source={require('../../assets/images/back.png')}
                        resizeMode="cover"
                        style={styles.back}
                    />
                </TouchableOpacity>
                <View>
                    <Image
                        style={appStyle.userHW45}
                        source={{uri: `${SITE_URL}${eventDetails.thumbnail}`}}
                        resizeMode="cover"
                    />
                </View>
                <View style={{display: 'flex', marginLeft: 10}}>
                    <Text style={[appStyle.label, appStyle.mb5]}>

                        {eventDetails && eventDetails.title
                            ? eventDetails.title.length > 30
                                ? `${eventDetails.title.slice(0, 30)}...`
                                : eventDetails.title
                            : ''}

                    </Text>
                    <Text style={[styles.dateTimeText, appStyle.dFlex, appStyle.alignItemCenter]}>
                        {startDate} <Text style={{color: '#6EB1FF'}}>|</Text> {startTime}-{endTime}</Text>
                </View>

            </View>
            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                style={{flex: 1}}
                contentContainerStyle={styles.container}
                resetScrollToCoords={{x: 0, y: 0}}
                scrollEnabled={true}
                extraHeight={Platform.OS === 'ios' ? 60 : 0}
            >
                {eventChat?.length > 0 ? (
                        <ScrollView style={[appStyle.px20, {flex: 1,paddingVertical: 20}]} showsVerticalScrollIndicator={false}
                                    ref={scrollViewRef}
                                    onScroll={handleScroll}
                                    scrollEventThrottle={16}
                                    contentContainerStyle={styles.contentContainer}


                        >

                            <View style={[appStyle.chatContainer, {paddingBottom: 80}]}>
                                {eventChat
                                    .map((message, index) => (
                                        <View key={index} style={{marginBottom: 15}}>
                                            {message.sender_id === userInfo.user.id ? (
                                                <View>
                                                    <View style={appStyle.userMessage}>
                                                        <View style={appStyle.rightSide}>
                                                            <Text style={appStyle.messageText}>{message.message}</Text>
                                                        </View>
                                                    </View>
                                                    <Text style={appStyle.messageTime}>
                                                        {formatMessageDate(message.created_at)}

                                                    </Text>
                                                </View>
                                            ) : (
                                                <View>

                                                    <View style={{marginLeft: 30}}>
                                                        <Text style={{
                                                            color: '#00000080',
                                                            fontSize: 14,
                                                            fontWeight: '500'
                                                        }}>{message.user[0].name}</Text>

                                                    </View>
                                                    <View style={appStyle.guestMessage}>
                                                        <Image
                                                            style={{width: 25, height: 25, borderRadius: 50, marginRight: 5}}
                                                            source={{uri: `${SITE_URL}${message.user[0].profile_picture}`}}
                                                            resizeMode="cover"
                                                        />
                                                        <View style={appStyle.leftSide}>
                                                            <Text>{message.message}</Text>
                                                        </View>
                                                    </View>
                                                    <Text style={[appStyle.messageTimeLight,{marginLeft: 30}]}>
                                                        {formatMessageDate(message.created_at)}

                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    ))}
                            </View>
                        </ScrollView>
                    )
                    : (
                        <View style={[appStyle.centerView, {flex: 1, justifyContent: 'center'}]}>
                            <Text style={{fontSize: 20, fontWeight: '600', color: '#00000060', textAlign: 'center'}}>No
                                Message Available</Text>
                        </View>

                    )
                }


                {/* Bottom nav */}
                <View style={styles.bottomNav}>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Write your message"
                            placeholderTextColor="#00000080"
                            keyboardType="default"
                            autoCapitalize="none"
                            value={message}
                            onChangeText={setMessage}
                        />
                        <TouchableOpacity
                            activeOpacity={1}
                            style={styles.sendButton}
                            onPress={() => handleMessageSend(eventId)}
                        >
                            <Image
                                source={require('../../assets/images/Send.png')}
                                style={{width: 50, height: 50, marginRight: -10}}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

            </KeyboardAwareScrollView>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    contentContainer: {
        flexGrow: 1,
        flexDirection: 'column-reverse',
    },
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: 20,
        backgroundColor: '#ffffff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#ccc',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        // borderBottomWidth: 1,
        // borderBottomColor: 'black',
        borderWidth: 1.5,
        borderRadius: 10,
        borderColor: '#D5D5D5',
    },
    input: {
        flex: 1,
        height: 55,
        paddingLeft: 15,
        textAlign: 'left'
    },
    sendButton: {
        paddingRight: 15,
    },
    profile: {
        width: 35,
        height: 35,
        borderRadius: 50

    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    dateTimeText: {
        color: '#898989',
        fontSize: 14,
        fontWeight: '500',
    },
});

export default EventChatView;
