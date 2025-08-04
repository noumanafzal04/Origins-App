import React, {useContext, useState} from "react";
import {Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import Footer from '../../screens/layout/homeLayout/Footer';
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {BASE_URL, SITE_URL} from "../../config";
import navigationService from "../../navigation/NavigationService";
import NavigationService from "../../navigation/NavigationService";

const Index = ({navigation}) => {
    const [deleteContent] = useState('Are you sure you want to delete this chat?');
    const {userInfo} = useContext(AuthContext);
    const [chats, setChats] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    // const [isLoading, setIsLoading] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [selectedMessageId, setSelectedMessageId] = useState(null);
    const [visible, setVisible] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            getUserChats();

            const interval = setInterval(() => {
                getUserChats();

            }, 15000);

            return () => clearInterval(interval);
        }, [userInfo,isDelete])
    );

    const getUserChats = async () => {
        // setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/messages/getChatUsersWithLastMessage`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {

                    setChats(result.data);
                    // setIsLoading(false);
                }
            }
        } catch (error) {
            // setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const filteredChats = chats.filter(chat => {
        const userNameMatch = chat.user_name.toLowerCase().includes(searchQuery.toLowerCase());
        const lastMessageMatch = chat.last_message.message.toLowerCase().includes(searchQuery.toLowerCase());
        return userNameMatch || lastMessageMatch;
    });


    const handleLongPress = (id) => {
        setSelectedMessageId(id);
        setVisible(true);
    };

    const handleDelete = async () => {
        setIsDelete(false);
        setVisible(false);

        try {
            const response = await fetch(`${BASE_URL}/messages/deleteChat/${selectedMessageId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (response.status === 200) {
                const result = await response.json();
                if (result.status === 200 && result.data.success) {
                    console.log('Message Deleted Successfully...');
                    setIsDelete(true);

                    setTimeout(() => {
                        setIsDelete(false);
                    }, 500);
                }
            }
        } catch (error) {
            // setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const handleClose = () => {
        setVisible(false);
    };

    const truncateText = (text, maxLength) => {
        if (text.length > maxLength) {
            return text.substring(0, maxLength - 3) + '...';
        } else {
            return text;
        }
    };

    const formatMessageTime = (createdAt) => {
        const messageDate = new Date(createdAt);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const isSameDate = (date1, date2) => {
            return (
                date1.getFullYear() === date2.getFullYear() &&
                date1.getMonth() === date2.getMonth() &&
                date1.getDate() === date2.getDate()
            );
        };

        const formatAMPM = (date) => {
            const hours = date.getHours();
            const minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
            const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
            return `${formattedHours}:${formattedMinutes} ${ampm}`;
        };

        if (isSameDate(messageDate, today)) {
            // If the message was created today, show minutes or hours ago
            const minutesAgo = Math.floor((today - messageDate) / (1000 * 60));
            if (minutesAgo < 60) {
                return `${minutesAgo} min ago`;
            } else {
                const hoursAgo = Math.floor(minutesAgo / 60);
                return `${hoursAgo} hour${hoursAgo > 1 ? 's' : ''} ago`;
            }
        } else if (isSameDate(messageDate, yesterday)) {
            // If the message was created yesterday, show "Yesterday"
            return 'Yesterday';
        } else {
            // Otherwise, show the formatted date and time
            const formattedDate = messageDate.toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: '2-digit'
            });
            const formattedTime = formatAMPM(messageDate);
            return `${formattedDate}`;
        }
    };


    return (
        <View style={[styles.container, appStyle.positionRelative]}>
            {/*{isLoading && <Loader/>}*/}

            <View style={[appStyle.dFlexJB, appStyle.px20, {
                backgroundColor: '#ffffff',
                paddingTop: 50,
                paddingBottom: 25,
                marginBottom: 0
            }]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.goBack()}

                        // onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Chat</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>


                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => NavigationService.navigate('ConnectionTypes', {
                            userID: userInfo.user.id,
                            userInfo,
                            title: 'Create Chat'
                        })}
                    >
                        <Image
                            source={require('../../assets/images/plus-icon.png')}
                            resizeMode="cover"
                            style={styles.circlePlus}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/*Search section*/}
            <View style={[appStyle.dFlexJS, appStyle.px20, {marginVertical: 20}]}>
                <View style={appStyle.search}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10, height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch2]}
                                    placeholder="Search..."
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchQuery}
                                    onChangeText={(text) => setSearchQuery(text)}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView style={[appStyle.flex, {paddingBottom: 20}]} showsVerticalScrollIndicator={false}>

                {filteredChats.length > 0 ? (
                    filteredChats.map((chat, index) => (

                        <View key={index}>

                            <View>
                                <TouchableOpacity
                                    // activeOpacity={1}
                                    onPress={() => navigationService.navigate('ChatView', {
                                        userId: chat.user_id,
                                        userInfo
                                    })}
                                    style={[appStyle.px20, appStyle.ps20, appStyle.bottomBorder]}
                                >
                                    <View style={[appStyle.dFlexJB, appStyle.alignItemCenter]}>
                                        <View style={appStyle.dFlexJS}>
                                            <Image
                                                style={appStyle.userHW45}
                                                source={{uri: `${SITE_URL}${chat.profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                            <View style={{display: 'flex', marginLeft: 10}}>
                                                <Text
                                                    style={[appStyle.h3, {marginBottom: 8}]}>{chat.user_name ?? ''}</Text>
                                                <Text
                                                    style={[appStyle.paraText, {
                                                        fontWeight: 400,
                                                        fontSize: 15,
                                                        color: '#00000075'
                                                    }]}>{truncateText(chat.last_message.message, 30)}</Text>
                                            </View>
                                        </View>
                                        <View style={[appStyle.dFlexJS, appStyle.alignItemCenter]}>
                                            <View>
                                                <Text style={appStyle.messageTime}>
                                                    {formatMessageTime(chat.last_message.created_at)}
                                                </Text>
                                                <View style={appStyle.dFlexJE}>

                                                    <View style={{display: 'flex', marginLeft: 10}}>
                                                        <Text style={[appStyle.paraText]}>{chat.timestamp}</Text>

                                                        {(userInfo.user.id !== chat.user_id && chat.unread_messages_count > 0) && (
                                                            <View style={styles.messageNumberParent}>
                                                                <Text
                                                                    style={styles.messageNumber}>{chat.unread_messages_count}</Text>
                                                            </View>
                                                        )}

                                                    </View>

                                                </View>
                                            </View>

                                            <View style={{marginLeft: 10}}>
                                                <TouchableOpacity
                                                    activeOpacity={1}
                                                    onPress={() => handleLongPress(chat.user_id)}
                                                >
                                                    <Image
                                                        style={{width: 28, height: 38,}}
                                                        source={require('../../assets/images/three-dots.png')}
                                                        resizeMode="contain"
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>

                        </View>
                    ))
                ) : (
                    <View style={[appStyle.centerView, {flex: 1, justifyContent: 'center'}]}>
                        <Text style={{fontSize: 20, fontWeight: '600', color: '#00000060', textAlign: 'center'}}>
                            No Chat Available</Text>
                    </View>
                )}


                {/*<CreatePostForumEventModal*/}
                {/*    navigation={navigation}*/}
                {/*    isVisible={isPostForumEventModal}*/}
                {/*    closeModal={closePostForumEventModal}*/}
                {/*/>*/}
            </ScrollView>

            <Modal
                transparent={true}
                visible={visible}
                onRequestClose={handleClose}

                style={{margin: 50}}
            >
                <View style={styles.overlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.heading3}>Delete</Text>
                        <Text style={[appStyle.ps20, styles.deleteContent]}>{deleteContent}</Text>
                        <View style={[appStyle.px10, appStyle.btnGroup]}>
                            <TouchableOpacity
                                // activeOpacity={1}
                                onPress={handleClose}
                                style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                            >
                                <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                // activeOpacity={1}
                                onPress={handleDelete}
                                style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                            >
                                <Text style={appStyle.btnTextWhite}>
                                    Yes
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                </View>
            </Modal>

            <Footer navigation={navigation}/>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        // paddingTop: 30,
        backgroundColor: '#f8f8f8',
        paddingBottom: 87
    },
    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    circlePlus: {
        height: 30,
        width: 30,
    },
    messageNumberParent: {
        color: '#fff',
        backgroundColor: '#E75D5D',
        borderRadius: 50,
        minWidth: 28,
        height: 28,
        paddingVertical: 1,
        paddingHorizontal: 2
    },
    messageNumber: {
        color: '#fff',
        lineHeight: 26,
        fontWeight: '800',
        textAlign: 'center'
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
        alignItems: 'center',
    },
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        margin: 0,
        paddingHorizontal: 20
    },
    messageContainer: {
        padding: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    message: {
        fontSize: 16,
        marginBottom: 10,
    },
    closeButton: {
        marginTop: 10,
    },

    heading3: {
        color: '#000000',
        fontSize: 20,
        fontWeight: '800',
    },
    deleteContent: {
        color: '#898989',
        fontSize: 16,
        fontWeight: '400',
        textAlign: 'center',
        lineHeight: 25,
    },

});
export default Index;
