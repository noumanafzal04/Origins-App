import React, {useEffect, useRef, useState} from 'react';
import {
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import ChatLayout from '../../screens/layout/ChatLayout/ChatLayout';
import {useFocusEffect} from '@react-navigation/native';
import {BASE_URL, SITE_URL} from '../../config';
import axios from 'axios';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import ImagePicker from "react-native-image-crop-picker";
import Video from "react-native-video";

const ChatView = ({navigation, route}) => {
    const {userId, userInfo} = route.params;
    const [errors, setErrors] = useState({});
    const [userChat, setUserChat] = useState([]);
    const [message, setMessage] = useState('');
    const [selectedMedia, setSelectedMedia] = useState([]);
    const [isSend, setIsSend] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [selectedMessageId, setSelectedMessageId] = useState(null);
    const scrollViewRef = useRef(null);
    const [visible, setVisible] = useState(false);
    const [deleteContent] = useState('Are you sure you want to delete this message?');

    const [isImageModalVisible, setImageModalVisible] = useState(false);
    const [currentImage, setCurrentImage] = useState(null);

    useFocusEffect(
        React.useCallback(() => {
            getUserChat();
            const interval = setInterval(() => {
                getUserChat();
            }, 10000);

            return () => clearInterval(interval);
        }, [userInfo, isSend, isDelete])
    );

    const handleLongPress = (id) => {
        setSelectedMessageId(id);
        setVisible(true);
    };

    const handleDelete = async () => {
        setIsDelete(false);
        setVisible(false);

        try {
            const response = await fetch(`${BASE_URL}/messages/delete/${selectedMessageId}`, {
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

    const openImageModal = (image) => {
        setCurrentImage(image);
        setImageModalVisible(true);
    };

    const closeImageModal = () => {
        setCurrentImage(null);
        setImageModalVisible(false);
    };

    const getUserChat = async () => {
        setIsSend(false);
        try {
            const response = await fetch(`${BASE_URL}/messages/getMessagesByUserId/${userId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserChat(result.data);
                    // setIsLoading(false);
                }
            }
        } catch (error) {
            // setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const handleScroll = ({nativeEvent}) => {
        const {layoutMeasurement, contentOffset, contentSize} = nativeEvent;
        const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 10; // Adjust the threshold
        setIsAtBottom(isAtBottom);
    };

    useEffect(() => {
        if (scrollViewRef.current && (isAtBottom || isSend)) {
            scrollViewRef.current.scrollToEnd({animated: false});
        }
    }, [userChat, isSend]);

    useEffect(() => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({animated: false});
        }
    }, []);

    const handleSelectMedia = () => {

        const maxAllowed = 5;
        const remainingSlots = maxAllowed - selectedMedia.length;

        if (remainingSlots <= 0) {
            alert('You have already selected the maximum number of media items.');
            return;
        }

        const options = {
            mediaType: "photo",
            multiple: true,
            maxFiles: remainingSlots,
        };

        ImagePicker.openPicker(options)
            .then((media) => {
                const newMedia = media.map((item) => ({
                    uri: item.path,
                    type: item.mime.startsWith("image") ? "image" : "video",
                    extension: item.mime.split("/")[1],
                }));
                setSelectedMedia((prevMedia) => [...prevMedia, ...newMedia]);
            })
            .catch((error) => {
                console.log("ImagePicker Error: ", error);
            });
    };

    const handleRemoveMedia = (indexToRemove) => {
        setSelectedMedia((prevMedia) =>
            prevMedia.filter((media, index) => index !== indexToRemove)
        );
    };


    const openCameraAndCaptureImage = () => {
        // Check if any media is already selected
        if (selectedMedia.length > 0) {
            // Show confirmation popup to replace existing media
            Alert.alert(
                'Replace Media',
                'Do you want to replace the existing media with a captured image?',
                [
                    {
                        text: 'Cancel',
                        onPress: () => console.log('Cancel Pressed'),
                        style: 'cancel',
                    },
                    {
                        text: 'Capture Image',
                        onPress: () => {
                            // Remove existing media
                            setSelectedMedia([]);
                            // Open camera to capture image
                            captureImage();
                        },
                    },
                ],
                {cancelable: false}
            );
        } else {
            // If no media is selected, directly open camera to capture image
            captureImage();
        }
    };

    const captureImage = () => {
        ImagePicker.openCamera({
            width: 300,
            height: 400,
            cropping: true,
        }).then(image => {
            // Handle captured image
            console.log('Captured Image: ', image);
            setSelectedMedia([
                {
                    uri: image.path,
                    type: 'image', // Assuming captured media is always an image
                    extension: image.mime.split('/')[1], // Get the image extension
                }
            ]);
        }).catch(error => {
            console.log('ImagePicker Error: ', error);
        });
    };


    const handleMessageSend = (userId) => {
        let newErrors = {};

        if (!message.trim() && selectedMedia.length === 0) {
            newErrors.message = 'Message is required';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            // setIsSend(false);

            // Keyboard.dismiss();

            setMessage('');
            const formData = new FormData();
            formData.append('receiver_id', userId);
            formData.append('message', message);

            if (selectedMedia.length > 0) {
                selectedMedia.forEach((media, index) => {
                    const mimeType = media.type === 'image' ? `image/${media.extension}` : `video/${media.extension}`;
                    formData.append(`media[${index}]`, {
                        uri: media.uri,
                        type: mimeType,
                        name: `media_${index}.${media.extension}`, // Ensure the correct name and type
                    });
                });
            }

            axios
                .post(
                    `${BASE_URL}/messages/store`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async (res) => {

                    console.log(res.data)

                    if (res.status === 200 && res.data.success) {
                        console.log('Message Sent Successfully...');
                        setIsSend(true);
                        setMessage('');
                        setSelectedMedia([]);
                        setTimeout(() => {
                            setIsSend(false);
                        }, 500);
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

    return (
        <ChatLayout navigation={navigation} userId={userId} userInfo={userInfo}>

            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                style={{flex: 1}}
                contentContainerStyle={styles.container}
                resetScrollToCoords={{x: 0, y: 0}}
                scrollEnabled={true}
                extraHeight={Platform.OS === 'ios' ? 60 : 0}

            >
                {userChat?.length > 0 ? (
                        <ScrollView style={[appStyle.px20, {flex: 1}]} showsVerticalScrollIndicator={false}
                                    ref={scrollViewRef}
                                    onScroll={handleScroll}
                                    scrollEventThrottle={16}
                                    contentContainerStyle={styles.contentContainer}

                        >
                            <View style={[appStyle.chatContainer, {paddingBottom: 80}]}>
                                {userChat.map((message, index) => (
                                    <View key={index} style={{marginBottom: 15}}>
                                        {message.sender_id === userInfo.user.id ? (
                                            <View>
                                                <TouchableOpacity
                                                    style={styles.button}
                                                    onLongPress={() => handleLongPress(message.id)}

                                                >
                                                    <View style={appStyle.userMessage}>
                                                        <View style={appStyle.rightSide}>
                                                           <View>
                                                               {
                                                                   message.media?.length > 0 && (
                                                                       <View style={styles.mediaContainer}>
                                                                           {message.media.map((mediaItem, mediaIndex) => (
                                                                               <View key={mediaIndex}>
                                                                                   <TouchableOpacity
                                                                                       onLongPress={() => handleLongPress(message.id)}
                                                                                       onPress={() => openImageModal(mediaItem)}
                                                                                   >
                                                                                       <Image
                                                                                           style={{
                                                                                               width: 250,
                                                                                               height: 150,
                                                                                               zIndex: 99,
                                                                                               marginBottom: 15,
                                                                                               borderRadius: 10
                                                                                           }}
                                                                                           source={{uri: `${SITE_URL}${mediaItem}`}}
                                                                                           resizeMode="cover"
                                                                                       />
                                                                                   </TouchableOpacity>
                                                                               </View>
                                                                           ))}
                                                                       </View>
                                                                   )
                                                               }
                                                           </View>

                                                            <Text style={appStyle.messageText}>{message.message}</Text>
                                                        </View>
                                                    </View>
                                                </TouchableOpacity>
                                                <Text style={appStyle.messageTime}>
                                                    {formatMessageDate(message.created_at)}
                                                </Text>
                                            </View>
                                        ) : (
                                            <View>
                                                <TouchableOpacity
                                                    style={styles.button}
                                                    onLongPress={() => handleLongPress(message.id)}
                                                >
                                                    <View style={appStyle.guestMessage}>
                                                        <View style={appStyle.leftSide}>
                                                            {
                                                                message.media?.length > 0 && (
                                                                    <View style={styles.mediaContainer}>
                                                                        {message.media.map((mediaItem, mediaIndex) => (
                                                                            <View key={mediaIndex}>
                                                                                <TouchableOpacity
                                                                                    onLongPress={() => handleLongPress(message.id)}
                                                                                    onPress={() => openImageModal(mediaItem)}
                                                                                >
                                                                                    <Image
                                                                                        style={{
                                                                                            width: 250,
                                                                                            height: 150,
                                                                                            zIndex: 99,
                                                                                            marginBottom: 15,
                                                                                            borderRadius: 10
                                                                                        }}
                                                                                        source={{uri: `${SITE_URL}${mediaItem}`}}
                                                                                        resizeMode="cover"
                                                                                    />
                                                                                </TouchableOpacity>
                                                                            </View>
                                                                        ))}
                                                                    </View>
                                                                )
                                                            }
                                                            <Text>{message.message}</Text>
                                                        </View>
                                                    </View>
                                                </TouchableOpacity>
                                                <Text style={[appStyle.messageTimeLight, {marginLeft: 0}]}>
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

                    <ScrollView horizontal>
                        {selectedMedia.map((media, index) => (
                            <View key={index}
                                  style={{
                                      position: 'relative',
                                      marginRight: 8,
                                      marginBottom: 2,
                                      paddingVertical: 10
                                  }}
                            >
                                {media.type === "image" ? (
                                    <Image
                                        source={{uri: media.uri}}
                                        style={{width: 75, height: 75}}
                                    />
                                ) : (
                                    <View style={{position: 'relative'}}>
                                        <Video
                                            source={{uri: media.uri}}
                                            style={{width: 75, height: 75,}}
                                            controls={false}
                                            muted={true}
                                            repeat={true}
                                        />

                                        <Image
                                            source={require('../../assets/images/play-icon.png')}
                                            style={{
                                                position: 'absolute',
                                                top: 25,
                                                left: 25,
                                                width: 20,
                                                height: 20,
                                            }}
                                        />

                                    </View>
                                )}

                                <TouchableOpacity
                                    activeOpacity={1}
                                    style={{position: 'absolute', top: 2, right: -5}}
                                    onPress={() => handleRemoveMedia(index)}
                                >
                                    <Text style={{
                                        fontSize: 7,
                                        backgroundColor: '#fdfcfc',
                                        paddingHorizontal: 4,
                                        paddingVertical: 4,
                                        color: '#FF0000',
                                        borderColor: '#FF0000',
                                        borderWidth: 1,
                                        borderRadius: 50,
                                        textAlign: 'center',
                                        alignSelf: 'center',
                                    }}>❌</Text>
                                </TouchableOpacity>

                            </View>
                        ))}
                    </ScrollView>

                    <View style={[appStyle.dFlexJB]}>
                        <View style={[
                            appStyle.dFlex,
                            appStyle.alignItemCenter, {width: '20%'}]}>
                            <TouchableOpacity
                                onPress={handleSelectMedia}
                            >
                                <Image
                                    source={require('../../assets/images/attach.png')}
                                    style={{width: 30, height: 30}}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={openCameraAndCaptureImage}
                            >
                                <Image
                                    source={require('../../assets/images/camera.png')}
                                    style={{width: 30, height: 30, marginHorizontal: 5}}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Write your message..."
                                placeholderTextColor="#00000080"
                                keyboardType="default"
                                autoCapitalize="none"
                                value={message}
                                onChangeText={setMessage}
                            />
                            <TouchableOpacity
                                activeOpacity={1}
                                style={styles.sendButton}
                                onPress={() => handleMessageSend(userId)}
                            >
                                <Image
                                    source={require('../../assets/images/Send.png')}
                                    style={{width: 50, height: 50, marginRight: -10}}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                </View>
            </KeyboardAwareScrollView>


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


            <Modal
                animationType="slide"
                transparent={true}
                visible={isImageModalVisible}
                onRequestClose={closeImageModal}
                style={{margin: 0}}
            >
                <View style={styles.modalContainer3}>
                    <TouchableOpacity style={styles.modalCloseButton} onPress={closeImageModal}>
                        <Image
                            source={require('../../assets/icons/primary-cross-icon.png')}
                            resizeMode="cover"
                            style={appStyle.crossImage1}
                        />
                    </TouchableOpacity>
                    <Image
                        source={{uri: `${SITE_URL}${currentImage}`}}
                        style={styles.fullImage}
                        resizeMode="contain"
                    />
                </View>
            </Modal>


        </ChatLayout>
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
        width: '80%',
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
        textAlign: 'left',
    },
    sendButton: {
        paddingRight: 15,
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

    modalContainer3: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCloseButton: {
        position: 'absolute',
        top: 70,
        right: 20,
        zIndex: 1000,
    },
    fullImage: {
        width: '100%',
        height: '100%',
    },
});

export default ChatView;
