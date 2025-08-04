import React, {useContext, useEffect, useRef, useState} from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Dimensions,
    View,
    TextInput,
    Platform
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {BASE_URL, SITE_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import ErrorModal from "../../components/modals/ErrorModal";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import axios from "axios";


const PostDetail = ({navigation, route}) => {
    const {userInfo} = useContext(AuthContext);
    const {postId} = route.params;

    // console.log(postId)

    const [post, setPost] = useState([]);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');

    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editingText, setEditingText] = useState('');

    const [userData, setUserData] = useState([]);
    const [isSend, setIsSend] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);

    const scrollViewRef = useRef(null);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [showFullText, setShowFullText] = useState(false);
    const maxLength = 200;

    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && postId) {
                fetchComments();
                // userProfile();
            }
        }, [userInfo, postId, isSend, isUpdate])
    );


    const fetchComments = async () => {
        try {
            const response = await fetch(BASE_URL + `/postComments/getAll/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setComments(result.data);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };


    const handleSubmitComment = () => {
        if (commentText.trim() !== '') {
            setCommentText('');

            const formData = new FormData();
            formData.append('post_id', postId);
            formData.append('comment', commentText);

            axios
                .post(
                    `${BASE_URL}/postComments/store`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async res => {
                    if (res.status === 200) {
                        console.log("Commented Successfully...");
                        setIsSend(true);
                        setCommentText('');

                        setTimeout(() => {
                            setIsSend(false);
                        }, 500);
                    }
                })
                .catch(error => {
                    console.log("Something went wrong please try again.!")
                });
        } else {
            console.log('Error', 'Please enter a valid comment.');
        }
    };

    const startEditing = (commentId, currentText) => {
        setEditingCommentId(commentId);
        setEditingText(currentText);
    };

    const cancelEditing = () => {
        setEditingCommentId(null);
        setEditingText('');
    };

    const updateComment = async () => {
        if (editingText.trim() === '') {
            console.log('Error: Comment cannot be empty.');
            return;
        }

        const formData = new FormData();
        formData.append('comment_id', editingCommentId);
        formData.append('comment', editingText);

        axios.post(
            `${BASE_URL}/postComments/update`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'multipart/form-data',
                },
            }
        ).then(res => {
            if (res.status === 200) {
                console.log("Comment Updated Successfully...");
                setEditingCommentId(null);
                setEditingText('');
                setIsUpdate(true);
                setTimeout(() => setIsUpdate(false), 500);
            }
        }).catch(error => {
            console.log("Something went wrong while updating comment!");
        });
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
    }, [comments, isSend]);

    useEffect(() => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({animated: false});
        }
    }, []);


    const toggleFullText = () => {
        setShowFullText(!showFullText);
    };

    const userProfile = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/getUserProfile/${userInfo.user.id}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserData(result.data[0]);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };


    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };


    const calculateTimeAgo = (createdAt) => {
        const currentDate = new Date();
        const seconds = Math.floor((currentDate.getTime() - new Date(createdAt).getTime()) / 1000);

        if (seconds < 60) {
            return 'just now';
        } else if (seconds < 3600) {
            return `${Math.floor(seconds / 60)}m ago`;
        } else if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)}h ago`;
        } else if (seconds < 2592000) {
            return `${Math.floor(seconds / 86400)}d ago`;
        } else if (seconds < 31536000) {
            return `${Math.floor(seconds / 2592000)}mo ago`;
        } else {
            return `${Math.floor(seconds / 31536000)}y ago`;
        }
    };

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, {backgroundColor: '#ffffff'}]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn, {paddingTop: 3}]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        // onPress={() => navigation.navigate('HomeIndex')}
                        onPress={() => navigation.goBack()}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Post Comments</Text>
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
                <View style={[{flex: 1, justifyContent: 'space-between'}]}>
                    <ScrollView style={[appStyle.px20, {flex: 1}]}
                                keyboardShouldPersistTaps="handled"
                                ref={scrollViewRef}
                                onScroll={handleScroll}
                                scrollEventThrottle={16}
                                contentContainerStyle={styles.contentContainer}
                    >
                        <View>
                            {comments.map((comment, index) => (
                                <View style={styles.commentItem} key={index}>
                                    <View style={[appStyle.dFlexJB, appStyle.alignItemCenter]}>
                                        <View style={[appStyle.dFlexJS]}>
                                            <View style={{marginBottom: 10}}>
                                                <Image
                                                    style={{
                                                        width: 30,
                                                        height: 30,
                                                        borderRadius: 50,
                                                        marginRight: 5
                                                    }}
                                                    source={{uri: `${SITE_URL}${comment.user[0].profile_picture}`}}
                                                    resizeMode="cover"
                                                />
                                            </View>

                                            <View>
                                                <Text style={{fontWeight: 'bold'}}>{comment.user[0].name}</Text>

                                            </View>
                                        </View>

                                        <View style={{alignItems: 'flex-end', justifyContent: 'space-evenly'}}>

                                            {userInfo.user.id === comment.created_by && (
                                                <TouchableOpacity
                                                    onPress={() => startEditing(comment.id, comment.comment)}>
                                                    <Image
                                                        style={styles.editIcon}
                                                        source={require('../../assets/images/edit.png')}
                                                        resizeMode="cover"
                                                    />
                                                </TouchableOpacity>
                                            )}

                                        </View>
                                    </View>
                                    <View style={[appStyle.dFlexJB]}>

                                        <Text style={styles.commentText}>{comment.comment}</Text>

                                        {/*<Text style={{flex: 1}}>{comment.comment}</Text>*/}
                                        <Text style={[appStyle.messageTimeLight]}>
                                            {calculateTimeAgo(comment.created_at)}
                                        </Text>
                                    </View>

                                    {editingCommentId === comment.id && (
                                        <View style={styles.editContainer}>
                                            <View>
                                                <TextInput
                                                    style={styles.editInput}
                                                    placeholder="Enter your comment"
                                                    placeholderTextColor="#00000080"
                                                    value={editingText}
                                                    onChangeText={setEditingText}
                                                />
                                            </View>
                                            <View style={styles.editButtons}>
                                                <TouchableOpacity style={styles.updateButton} onPress={updateComment}>
                                                    <Text style={styles.buttonText}>Update</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={styles.cancelButton} onPress={cancelEditing}>
                                                    <Text style={styles.buttonText}>Cancel</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    )}
                                </View>


                            ))}
                        </View>
                    </ScrollView>

                    <View style={[appStyle.px20, {backgroundColor: '#ffffff'}]}>
                        <View style={styles.commentForm}>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter your comment"
                                placeholderTextColor="#00000080"
                                value={commentText}
                                onChangeText={text => setCommentText(text)}

                            />
                            <TouchableOpacity style={styles.sendButton}
                                              onPress={handleSubmitComment}
                            >
                                <Text style={styles.sendButtonText}>Send</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAwareScrollView>

        </View>
    );
}

const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 0,
        backgroundColor: '#f8f8f8',
    },
    contentContainer: {
        flexGrow: 1,
        flexDirection: 'column-reverse',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    footerLeft: {
        flex: 0.7,
        marginRight: 5,
    },

    image: {
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        width: width,
        height: '100%',
    },
    dots: {
        height: 12,
        width: 12,
        borderRadius: 50
    },


    userName: {
        paddingTop: 10,
        paddingLeft: 0,
        color: '#898989',
        fontSize: 18,
        fontWeight: '600',
        left: 90
    },
    imgUser: {
        width: 45,
        height: 45,
        borderRadius: 50,
    },
    commentItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'lightgray',
    },

    commentForm: {
        flexDirection: 'row',
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#ffffff'
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#b7b6b6',
        borderRadius: 5,
        paddingHorizontal: 10,
        marginRight: 10,
        textAlign: 'left'
    },
    sendButton: {
        backgroundColor: '#6EB1FF',
        paddingVertical: 14,
        paddingHorizontal: 25,
        borderRadius: 5,
        display: 'flex',
        alignItems: 'center',
        alignSelf: 'center',
    },
    sendButtonText: {
        color: 'white',
        fontSize: 15,
        textAlign: 'center',

    },

    editIcon: {
        width: 20,
        height: 20,
    },
    editContainer: {
        marginTop: 20,
    },
    editInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#b7b6b6',
        borderRadius: 5,
        paddingHorizontal: 10,
        marginRight: 10,
        textAlign: 'left',
        paddingVertical: 14
    },
    editButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginTop: 5,
        gap: 5,
    },
    updateButton: {
        backgroundColor: '#6EB1FF',
        padding: 10,
        borderRadius: 5,
        paddingHorizontal: 15
    },
    cancelButton: {
        backgroundColor: '#d9534f',
        padding: 10,
        borderRadius: 5,
        paddingHorizontal: 15

    },
    buttonText: {
        color: '#fff',
        fontSize: 12
    },
    commentText: {
        fontSize: 12,
        flex: 1,
        paddingRight: 10
    },
});
export default PostDetail;
