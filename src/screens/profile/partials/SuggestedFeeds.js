import React, {useEffect, useRef, useState} from 'react';
import {
    Alert,
    Image,
    KeyboardAvoidingView, Linking,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import Video from "react-native-video";
import axios from "axios";
import NavigationService from "../../../navigation/NavigationService";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";
import EditDeleteModal from "../../../components/EditDeleteModal";

const SuggestedFeeds = ({navigation, posts, userInfo, userId, setIsDeleted,shouldRestrictView}) => {

    const userPosts = posts.filter(post => post.created_by === userId);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [commentCounts, setCommentCounts] = useState({});
    const [savedPosts, setSavedPosts] = useState([]);

    const [likeStatus, setLikeStatus] = useState({});
    const [likesCount, setLikesCount] = useState({});

    const [isImageModalVisible, setImageModalVisible] = useState(false);
    const [currentImage, setCurrentImage] = useState(null);
    const [localData, setLocalData] = useState([]);

    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isModalEditOrDeleteVisible, setIsModalEditOrDeleteVisible] = useState(false);


    const openEditOrDeleteModal = (postId, event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setSelectedPostId(postId);
        setIsModalEditOrDeleteVisible(true);
    }


    const closeEditOrDeleteModal = () => {
        setIsModalEditOrDeleteVisible(false);
        setSelectedPostId(null);
    }

    useEffect(() => {
        setLocalData(userPosts);
        initializeLikeStatus();
        initializeCommentsCount();
    }, [posts]);

    const initializeLikeStatus = () => {
        const initialLikeStatus = {};
        const initialLikesCount = {};
        posts.forEach(post => {
            initialLikeStatus[post.id] = post.likes.some(like => like.liked_by === userInfo.user.id) || false;
            initialLikesCount[post.id] = post.likes_count || 0;
        });
        setLikeStatus(initialLikeStatus);
        setLikesCount(initialLikesCount);
    };

    const initializeCommentsCount = () => {
        const initialCommentsCount = {};
        posts.forEach(post => {
            initialCommentsCount[post.id] = post.comments_count;
        });
        setCommentCounts(initialCommentsCount);
    };

    useEffect(() => {
        if (isModalVisible && selectedPost !== null) {
            fetchComments(selectedPost);
        }
    }, [isModalVisible, selectedPost]);

    const toggleModal = async (postId) => {
        setComments([]);
        setSelectedPost(postId);
        setIsModalVisible(!isModalVisible);
    };

    const openImageModal = (image) => {
        setCurrentImage(image);
        setImageModalVisible(true);
    };

    const closeImageModal = () => {
        setCurrentImage(null);
        setImageModalVisible(false);
    };

    const fetchComments = async (postId) => {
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

    const checkLikePostExist = async (postId) => {
        try {
            const response = await fetch(BASE_URL + `/postLikes/getPostLikes/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    return result.data.some(like => like.liked_by === userInfo.user.id);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
        return false; // Return false if an error occurs or data is empty
    };

    // const handleSubmitComment = () => {
    //     if (selectedPost && commentText.trim() !== '') {
    //         setCommentText('');
    //
    //         const formData = new FormData();
    //         formData.append('post_id', selectedPost);
    //         formData.append('comment', commentText);
    //
    //         axios
    //             .post(
    //                 `${BASE_URL}/postComments/store`,
    //                 formData,
    //                 {
    //                     headers: {
    //                         Authorization: `Bearer ${userInfo.token}`,
    //                         'Content-Type': 'multipart/form-data',
    //                     },
    //                 },
    //             )
    //             .then(async res => {
    //                 if (res.status === 200) {
    //                     console.log("Commented Successfully...");
    //                     setCommentText('');
    //                     fetchComments(selectedPost);
    //
    //                     setCommentCounts(prevCount => ({
    //                         ...prevCount,
    //                         [selectedPost]: prevCount[selectedPost] + 1
    //                     }));
    //
    //                 }
    //             })
    //             .catch(error => {
    //                 console.log("Something went wrong please try again.!")
    //             });
    //     } else {
    //         console.log('Error', 'Please enter a valid comment.');
    //     }
    // };

    const handleLike = async (postId) => {
        try {
            if (postId) {
                const formData = new FormData();
                formData.append('post_id', postId);

                const response = await axios.post(`${BASE_URL}/postLikes/likePost`, formData, {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                });

                if (response.status === 200) {
                    console.log("Post Like Successfully...");
                    const isLiked = await checkLikePostExist(postId);
                    setLikeStatus(prevStatus => ({
                        ...prevStatus,
                        [postId]: isLiked
                    }));

                    setLikesCount(prevCount => ({
                        ...prevCount,
                        [postId]: isLiked ? prevCount[postId] + 1 : prevCount[postId] - 1
                    }));
                }
            } else {
                Alert.alert('Error', 'Please enter a valid comment.');
            }
        } catch (error) {
            console.log("Something went wrong please try again.!")
        }
    };


    useFocusEffect(
        React.useCallback(() => {
            getSavedPosts();
        }, [userInfo])
    );

    const getSavedPosts = async () => {
        try {
            const response = await fetch(BASE_URL + `/savedItems/getSavedPosts`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data && Array.isArray(result.data.posts)) {
                    const savedPostIds = result.data.posts.map(post => post.id);
                    setSavedPosts(savedPostIds);
                } else {
                    setSavedPosts([]);
                }
            } else {
                setSavedPosts([]);
            }
        } catch (error) {
            setSavedPosts([]);
            console.log('Something went wrong, please try again.');
        }
    };

    const handleSavedPosts = async (postId) => {

        try {
            const updatedData = localData.map(post => {
                if (post.id === postId) {
                    const newSavedStatus = !post.saved_post; // Toggle the saved_forum
                    return {...post, saved_post: newSavedStatus}; // Return updated forum object
                }
                return post;
            });
            setLocalData(updatedData);
            const type = "post";
            await savePost(type, postId, userInfo);
        } catch (error) {
            console.log("error" + error)
        }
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

    const handleOpenLocation = (e, address) => {
        if (address) {
            // const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
            Linking.openURL(url)
                .catch(err => console.error('Error opening Google Maps', err))
        }

    }

    const parseHashtags = (text) => {
        const regex = /(#\w+)/g;
        return text.split(regex).map((part) => ({
            text: part,
            isHashtag: regex.test(part),
        }));
    };

    return (
        <>
            {localData && localData.length > 0 ? (
                localData
                    .slice()
                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                    .map((post, index) => (
                        <View key={index} style={[appStyle.suggestedFeeds, {marginBottom: 10}]}>
                            <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                                <View style={styles.left}>
                                    <TouchableOpacity>
                                        <Image
                                            style={{width: 45, height: 45, borderRadius: 50}}
                                            source={{uri: `${SITE_URL}${post.user[0].profile_picture}`}}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                    <View style={{display: 'flex', marginLeft: 10}}>
                                        <Text style={appStyle.homeHeading1}>{post.user[0].user_name}</Text>
                                        <Text style={{color: '#6EB1FF', fontSize: 16}}>
                                            Pinned
                                            <Text style={{color: '#aba3a3', fontSize: 16}}>
                                                .{calculateTimeAgo(post.created_at)}
                                            </Text>
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.right}>
                                    <View style={styles.centerView}>
                                        {(userInfo.user.id === userId) && (
                                            <TouchableOpacity
                                                onPress={(event) => openEditOrDeleteModal(post.id, event)}>
                                                <Image
                                                    style={{width: 25, height: 35}}
                                                    source={require('../../../assets/images/three-dots.png')}
                                                    resizeMode="contain"
                                                />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>
                            <View>
                                <Text style={[styles.feedPara, {marginBottom: 10}]}>
                                    {parseHashtags(post.description).map((part, index) =>
                                        part.isHashtag ? (
                                            <Text key={index} style={{color: "#6EB1FF"}}>
                                                {part.text}
                                            </Text>
                                        ) : (
                                            part.text
                                        )
                                    )}
                                </Text>

                                {
                                    post.link && (
                                        <Text
                                            style={appStyle.linkText}
                                            onPress={() => {
                                                Linking.openURL(post.link); // Open the link when clicked
                                            }}
                                        >
                                            {post.link ?? ''}
                                        </Text>
                                    )
                                }
                            </View>
                            <View>
                                {post.media.length > 1 ? (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                        <View style={styles.suggestedPhotos}>
                                            {post.media.map((mediaItem, mediaIndex) => (
                                                <View style={styles.suggestedPhotoItem} key={mediaIndex}>
                                                    <TouchableOpacity onPress={() => openImageModal(mediaItem)}>
                                                        {mediaItem.endsWith('.mp4') ? (
                                                            <Video
                                                                source={{uri: `${SITE_URL}${mediaItem}`}}
                                                                style={{width: 120, height: 120}}
                                                                resizeMode="cover"
                                                                shouldPlay={true}
                                                                isMuted={true}
                                                                isLooping
                                                            />
                                                        ) : (
                                                            <Image
                                                                style={{width: 120, height: 120, borderRadius: 16}}
                                                                source={{uri: `${SITE_URL}${mediaItem}`}}
                                                                resizeMode="cover"
                                                            />
                                                        )}
                                                    </TouchableOpacity>
                                                </View>
                                            ))}
                                        </View>
                                    </ScrollView>
                                ) : (
                                    post.media.length === 1 && (
                                        <View>
                                            <TouchableOpacity onPress={() => openImageModal(post.media[0])}>

                                                {post.media[0].endsWith('.mp4') ? (

                                                    <Video
                                                        source={{uri: `${SITE_URL}${post.media[0]}`}}
                                                        style={{width: 350, height: 200}}
                                                        resizeMode="cover"
                                                        shouldPlay={true}
                                                        isMuted={true}
                                                        isLooping
                                                    />
                                                ) : (
                                                    <Image
                                                        style={{width: '100%', height: 200, borderRadius: 16}}
                                                        source={{uri: `${SITE_URL}${post.media[0]}`}}
                                                        resizeMode="cover"
                                                    />
                                                )}
                                            </TouchableOpacity>
                                        </View>
                                    )
                                )}
                            </View>
                            {post.location_data && post.location_data !== "{}" && (
                                <View style={[styles.foodLocation, {marginTop: 15}]}>
                                    <View style={[appStyle.dFlexJB, {flex: 1, marginBottom: 10}]}>
                                        <View style={{flex: 1}}>
                                            <View style={{
                                                flexDirection: 'column',
                                                marginTop: 10,
                                                flex: 1,
                                                width: "100%"
                                            }}>
                                                <Text style={[appStyle.label, {marginBottom: 10}]}>Location</Text>
                                                <TouchableOpacity
                                                    onPress={(e) => handleOpenLocation(e, post.address || "")}
                                                    style={{
                                                        flexDirection: 'row',
                                                        alignItems: "center",
                                                        flex: 1,
                                                        width: "100%"
                                                    }}>
                                                    <TouchableOpacity>
                                                        <Image
                                                            style={{width: 22, height: 27}}
                                                            source={require('../../../assets/images/Group.png')}
                                                            resizeMode="cover"
                                                        />
                                                    </TouchableOpacity>
                                                    <Text style={{
                                                        color: '#aba3a3',
                                                        fontSize: 16,
                                                        fontWeight: '600',
                                                        marginTop: 2,
                                                        marginLeft: 10,
                                                        flex: 1
                                                    }}>
                                                        {post.address ?? ''}
                                                    </Text>
                                                    <Image resizeMode="contain"
                                                           style={{width: 23, height: 25, marginRight: -2}}
                                                           source={require("../../../assets/images/arrow-right.png")}/>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            )}
                            <View style={[appStyle.dFlexJB, {marginTop: 25}]}>
                                <View style={styles.left}>
                                    <View style={styles.iconsView}>
                                        <TouchableOpacity onPress={() => handleLike(post.id)} disabled={shouldRestrictView}>
                                            <Image
                                                style={{width: 27, height: 22}}
                                                source={likeStatus[post.id] ? require('../../../assets/images/active-heart.png') : require('../../../assets/images/heart.png')}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                        <Text style={styles.iconsText}>{likesCount[post.id] || 0}</Text>
                                    </View>
                                    <View style={styles.iconsView}>
                                        <TouchableOpacity
                                            // onPress={() => toggleModal(post.id)}
                                            onPress={() => NavigationService.navigate('PostDetail', {postId: post.id})}
                                            disabled={shouldRestrictView}
                                        >
                                            <Image
                                                style={{width: 27, height: 22}}
                                                source={require('../../../assets/images/messages.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                        <Text style={styles.iconsText}>{commentCounts[post.id] || 0}</Text>
                                    </View>
                                    <View style={styles.iconsView}>
                                        <TouchableOpacity onPress={() => shareItem(post)}>
                                            <Image
                                                style={{width: 25, height: 24}}
                                                source={require('../../../assets/images/share.png')}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                <View style={styles.right}>
                                    <View style={styles.centerView}>
                                        <TouchableOpacity onPress={() => handleSavedPosts(post.id)} disabled={shouldRestrictView}>
                                            <Image
                                                style={{width: 25, height: 30}}
                                                source={post.saved_post
                                                    ? require('../../../assets/images/save-active.png')
                                                    : require('../../../assets/images/save.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>


                            {/*<Modal*/}
                            {/*    animationType="slide"*/}
                            {/*    transparent={true}*/}
                            {/*    visible={isModalVisible}*/}
                            {/*    onRequestClose={toggleModal}>*/}
                            {/*    <KeyboardAvoidingView*/}
                            {/*        style={{flex: 1}}*/}
                            {/*        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}*/}
                            {/*        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>*/}
                            {/*        <View style={styles.modalContainer}>*/}
                            {/*            <View style={[styles.modalContent, {position: 'relative'}]}>*/}
                            {/*                <View style={{*/}
                            {/*                    position: 'absolute', top: 15,*/}
                            {/*                    right: 15, zIndex: 999*/}
                            {/*                }}>*/}
                            {/*                    <TouchableOpacity activeOpacity={1} onPress={toggleModal}>*/}
                            {/*                        <Image*/}
                            {/*                            source={require('../../../assets/icons/primary-cross-icon.png')}*/}
                            {/*                            resizeMode="cover"*/}
                            {/*                            style={appStyle.crossImage1}*/}
                            {/*                        />*/}
                            {/*                    </TouchableOpacity>*/}
                            {/*                </View>*/}
                            {/*                <View style={{paddingTop: 60}}>*/}
                            {/*                    {comments.length > 0 ? (*/}
                            {/*                        <ScrollView style={styles.commentList}>*/}
                            {/*                            {comments.map((comment, index) => (*/}
                            {/*                                <View style={styles.commentItem} key={index}>*/}
                            {/*                                    <View style={[appStyle.dFlexJS]}>*/}
                            {/*                                        <View style={{marginBottom: 10}}>*/}
                            {/*                                            <Image*/}
                            {/*                                                style={{*/}
                            {/*                                                    width: 30,*/}
                            {/*                                                    height: 30,*/}
                            {/*                                                    borderRadius: 50,*/}
                            {/*                                                    marginRight: 5*/}
                            {/*                                                }}*/}
                            {/*                                                source={{uri: `${SITE_URL}${comment.user[0].profile_picture}`}}*/}
                            {/*                                                resizeMode="cover"*/}
                            {/*                                            />*/}
                            {/*                                        </View>*/}
                            {/*                                        <Text*/}
                            {/*                                            style={{fontWeight: 'bold'}}>{comment.user[0].name}</Text>*/}
                            {/*                                    </View>*/}
                            {/*                                    <Text>{comment.comment}</Text>*/}
                            {/*                                </View>*/}
                            {/*                            ))}*/}
                            {/*                        </ScrollView>*/}
                            {/*                    ) : (*/}
                            {/*                        <Text>No comments available</Text>*/}
                            {/*                    )}*/}
                            {/*                </View>*/}
                            {/*                <View style={styles.commentForm}>*/}
                            {/*                    <TextInput*/}
                            {/*                        style={styles.input}*/}
                            {/*                        placeholder="Enter your comment"*/}
                            {/*                        placeholderTextColor="#00000080"*/}
                            {/*                        value={commentText}*/}
                            {/*                        onChangeText={text => setCommentText(text)}*/}
                            {/*                    />*/}
                            {/*                    <TouchableOpacity style={styles.sendButton}*/}
                            {/*                                      onPress={handleSubmitComment}>*/}
                            {/*                        <Text style={styles.sendButtonText}>Send</Text>*/}
                            {/*                    </TouchableOpacity>*/}
                            {/*                </View>*/}
                            {/*            </View>*/}
                            {/*        </View>*/}
                            {/*    </KeyboardAvoidingView>*/}
                            {/*</Modal>*/}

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
                                            source={require('../../../assets/icons/primary-cross-icon.png')}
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

                        </View>
                    ))
            ) : (
                <View>
                    <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                        <Image
                            style={{width: 100, height: 100, marginBottom: 20}}
                            source={require('../../../assets/images/no-data.png')}
                            resizeMode="cover"
                        />
                        <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Post Uploaded Yet!</Text>
                    </View>
                </View>
            )}


            {isModalEditOrDeleteVisible && (
                <EditDeleteModal
                    isVisible={isModalEditOrDeleteVisible}
                    closeModal={closeEditOrDeleteModal}
                    selectedModalPosition={selectedModalPosition}
                    postType="post"
                    postId={selectedPostId}
                    userInfo={userInfo}
                    setIsDeleted={setIsDeleted}
                />
            )}
        </>
    )
}

const styles = StyleSheet.create({

    left: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    right: {
        justifyContent: 'flex-end',
    },
    feedPara: {
        color: '#00000080',
        fontSize: 15,
        fontWeight: '500',
    },
    feedTags: {
        marginTop: 10,
        color: '#6EB1FF',
        fontSize: 16,
        fontWeight: '800',
    },
    iconsView: {
        marginRight: 15,
        flexDirection: 'row'
    },
    iconsText: {
        marginLeft: 5,
        fontSize: 18,
        fontWeight: '600',
        color: '#aba3a3'
    },
    suggestedPhotos: {
        marginTop: 10,
        flexDirection: 'row',
    },
    suggestedPhotoItem: {
        marginRight: 10,
    },

    suggestedVideo: {
        width: 150,
        height: 100,
    },
    suggestedItemImage: {
        // style={[styles.image, {height: 300, flex: 1, borderRadius: 10}]}
        width: 150,
        height: 100,
        // borderRadius:20
    },

    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
    },
    modalContent: {
        backgroundColor: 'white',
        maxHeight: '70%',
        minHeight: '16%',
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
        paddingHorizontal: 20,
        paddingBottom: 20
    },
    commentForm: {
        flexDirection: 'row',
        paddingTop: 10,
        paddingBottom: 5,
        backgroundColor: '#ffffff'
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#b7b6b6',
        borderRadius: 5,
        paddingHorizontal: 10,
        marginRight: 10,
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
    commentList: {
        height: '80%',
    },
    commentItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'lightgray',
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

export default SuggestedFeeds;
