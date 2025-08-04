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
    Platform, Linking, Modal
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {BASE_URL, SITE_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import ErrorModal from "../../components/modals/ErrorModal";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import axios from "axios";
import NavigationService from "../../navigation/NavigationService";
import navigationService from "../../navigation/NavigationService";
import Video from "react-native-video";
import {shareItem} from "../../components/share/ShareUtil";
import ReportOrBlockProfileModal from "../../components/ReportOrBlockProfileModal";
import {savePost} from "../services/SaveAnyPost";
import SmallLoader from "../../components/loader/SmallLoader";


const PostDetailScreen = ({navigation, route}) => {
    const {userInfo} = useContext(AuthContext);
    const {postId} = route.params;

    const [post, setPost] = useState([]);
    const [likesStatus, setLikesStatus] = useState(false); // Initialize likesStatus state
    const [isLoading, setIsLoading] = useState(false);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isImageModalVisible, setImageModalVisible] = useState(false);
    const [currentImage, setCurrentImage] = useState(null);
    const [showFullText, setShowFullText] = useState(false);
    const maxLength = 200;

    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && postId) {
                getPostDetail();
            }
        }, [userInfo, postId,])
    );


    const getPostDetail = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/post/get/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data && result.data.length > 0) {
                    console.log("Post Detail");
                    console.log(userInfo.user.id)
                    console.log(result.data[0]);
                    const postData = result.data[0];  // Since the response is an array, get the first element
                    setPost(postData);
                    const isLiked = postData.likes.some(like => like.liked_by === userInfo.user.id);
                    setLikesStatus(isLiked);
                    setIsLoading(false);


                } else {
                    setIsLoading(false);
                    openErrorModal('No post data found!');
                }
            }
        } catch (error) {
            setIsLoading(false);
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

    const handleOpenLocation = (e, address) => {
        if (address) {
            // const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
            Linking.openURL(url)
                .catch(err => console.error('Error opening Google Maps', err))
        }

    }

    const handleSavedPosts = async (postId) => {
        // Toggle the saved status of the post (optimistic UI update)
        const updatedSavedStatus = !post.saved_post;
        const updatedPost = { ...post, saved_post: updatedSavedStatus };

        // Update the local state immediately for responsive UI
        setPost(updatedPost);

        try {
            // Prepare the form data to send
            const formData = new FormData();
            formData.append('type', 'post');          // Set the type to 'post'
            formData.append('type_id', postId);       // Set the type_id to the postId

            // Send a POST request to save or unsave the post
            const response = await axios.post(
                `${BASE_URL}/savedItems/saveItem`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.status !== 200) {
                // If the API fails, revert the local change
                console.error('Failed to save/unsave post');
                // Revert the UI change back to the previous state
                setPost(post);
            }
        } catch (error) {
            // If an error occurs, revert the local change
            console.error('Error toggling saved status:', error);
            setPost(post);  // Revert the UI change
        }
    };


    const handleLike = async () => {
        const updatedLikesStatus = !likesStatus; // Toggle the like status
        setLikesStatus(updatedLikesStatus); // Optimistic UI update

        try {
            const formData = new FormData();
            formData.append('post_id', postId);  // API only requires post_id

            // Send the request to like/unlike the post
            const response = await axios.post(
                `${BASE_URL}/postLikes/likePost`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            // Check if API request was successful
            if (response.status === 200) {
                // Successfully liked/unliked, update post data if necessary
                getPostDetail();
            } else {
                // If the API call fails, revert the optimistic UI update
                setLikesStatus(!updatedLikesStatus);
            }
        } catch (error) {
            console.error('Error toggling like status:', error);
            // Revert optimistic update in case of error
            setLikesStatus(!updatedLikesStatus);
        }
    };

    const openImageModal = (image) => {
        setCurrentImage(image);
        setImageModalVisible(true);
    };

    const closeImageModal = () => {
        setCurrentImage(null);
        setImageModalVisible(false);
    };



    // const parseHashtags = (text) => {
    //     const regex = /(#\w+)/g;
    //     return text.split(regex).map((part) => ({
    //         text: part,
    //         isHashtag: regex.test(part),
    //     }));
    // };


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
            {isLoading && <SmallLoader/>}
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, {backgroundColor: '#ffffff'}]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn, {paddingTop: 3}]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                        // onPress={() => navigation.goBack()}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Post Detail</Text>
                </View>
            </View>

            <View style={{paddingHorizontal: 10}}>
                <View style={[appStyle.suggestedFeeds, {marginBottom: 10,}]}>

                    <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                        <View style={styles.left}>
                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => {
                                    if (userInfo.user.id === post.created_by) {
                                        navigationService.navigate('Profile', {
                                            userId: userInfo.user.id,
                                            userInfo
                                        });
                                    } else {
                                        navigationService.navigate('ConnectionProfile', {
                                            userId: post.created_by,
                                            userInfo
                                        });
                                    }
                                }}
                            >
                                <Image
                                    style={{ width: 45, height: 45, borderRadius: 50 }}
                                    source={{
                                        uri: post?.user?.[0]?.profile_picture
                                            ? `${SITE_URL}${post.user[0].profile_picture}`
                                            : `${SITE_URL}/path_to_default_image.jpg`, // Fallback image if no profile picture
                                    }}
                                    resizeMode="cover"
                                />


                            </TouchableOpacity>
                            <View style={{display: 'flex', marginLeft: 10}}>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => {
                                        if (userInfo.user.id === post.created_by) {
                                            navigationService.navigate('Profile', {
                                                userId: userInfo.user.id,
                                                userInfo
                                            });
                                        } else {
                                            navigationService.navigate('ConnectionProfile', {
                                                userId: post.created_by,
                                                userInfo
                                            });
                                        }
                                    }}
                                >
                                    <Text style={appStyle.homeHeading1}>
                                        {post?.user && post.user.length > 0 ? post.user[0].user_name : ''}
                                    </Text>
                                </TouchableOpacity>
                                <Text style={{color: '#6EB1FF', fontSize: 16}}>Pinned
                                    <Text style={{
                                        color: '#aba3a3',
                                        fontSize: 16
                                    }}>.{calculateTimeAgo(post.created_at)}</Text>
                                </Text>
                            </View>
                        </View>
                        <View style={styles.right}>
                            <View style={styles.centerView}>
                                {(userInfo.user.id !== post.created_by) && (
                                    <TouchableOpacity
                                        style={[styles.left]}
                                        onPress={(event) => openReportOrBlockProfileModal(event, post.id, post.created_by)}
                                    >
                                        <Image
                                            style={{width: 28, height: 38}}
                                            source={require('../../assets/images/three-dots.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    </View>
                    <View>
                        <Text style={[styles.feedPara, {marginBottom: 10}]}>
                            {post.description}
                            {/*{parseHashtags(post.description).map((part, index) =>*/}
                            {/*    part.isHashtag ? (*/}
                            {/*        <Text key={index} style={{color: "#6EB1FF"}}>*/}
                            {/*            {part.text}*/}
                            {/*        </Text>*/}
                            {/*    ) : (*/}
                            {/*        part.text*/}
                            {/*    )*/}
                            {/*)}*/}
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

                        {/*<Text style={styles.feedTags}>#office2 #officeculture2</Text>*/}
                    </View>

                    <View>
                        {post?.media?.length > 1 ? (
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
                            post?.media?.length === 1 && (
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

                    {post?.location_data && post?.location_data !== "{}" && (
                        <View style={[styles.foodLocation, {marginTop: 15}]}>
                            <View style={[appStyle.dFlexJB, {flex: 1, marginBottom: 10}]}>
                                <View style={{flex: 1}}>
                                    <View style={{flex: 1}}>
                                        {/*<Text style={appStyle.homeHeading1}>Tommy Bahama..</Text>*/}
                                        <View style={{
                                            flexDirection: 'column',
                                            marginTop: 10,
                                            flex: 1,
                                            width: "100%"
                                        }}>
                                            <Text style={[appStyle.label, {marginBottom: 10}]}>Location</Text>
                                            <TouchableOpacity
                                                // onPress={(e) => handleOpenLocation(e, post.address || "")}
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: "center",
                                                    width: "100%",
                                                    flex: 1
                                                }}>
                                                <Image
                                                    style={{width: 22, height: 27}}
                                                    source={require('../../assets/images/Group.png')}
                                                    resizeMode="cover"
                                                />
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
                                                       source={require("../../assets/images/arrow-right.png")}/>
                                            </TouchableOpacity>

                                        </View>
                                    </View>
                                </View>
                                {/*<View style={{flex: 0.1}}>*/}
                                {/*    <TouchableOpacity>*/}
                                {/*        <Image*/}
                                {/*            style={{width: 15, height: 25}}*/}
                                {/*            source={require('../../../assets/images/arrow-right.png')}*/}
                                {/*            resizeMode="cover"*/}
                                {/*        />*/}
                                {/*    </TouchableOpacity>*/}
                                {/*</View>*/}
                            </View>
                        </View>
                    )}


                    <View style={[appStyle.dFlexJB, {marginTop: 25}]}>
                        <View style={styles.left}>
                            <View style={styles.iconsView}>
                                {/* Like Button */}
                                <TouchableOpacity onPress={handleLike}>
                                    <Image
                                        style={{ width: 24, height: 22 }}
                                        source={
                                            likesStatus
                                                ? require('../../assets/images/active-heart.png')  // Active Heart
                                                : require('../../assets/images/heart.png')         // Inactive Heart
                                        }
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>

                                {/* Like Count */}
                                <Text style={styles.iconsText}>
                                    {post?.likes_count ?? '0'}
                                </Text>
                            </View>
                            <View style={styles.iconsView}>

                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => NavigationService.navigate('PostDetail', {postId: post.id})}
                                >

                                    <Image
                                        style={{width: 27, height: 23}}
                                        source={require('../../assets/images/messages.png')}
                                        resizeMode="contain"
                                    />

                                </TouchableOpacity>
                                <Text style={styles.iconsText}>
                                    {post.comments_count}
                                    {/*{commentCounts[post.id] || 0}*/}

                                </Text>
                            </View>
                            <View style={[styles.iconsView]}>
                                <TouchableOpacity
                                    onPress={() => shareItem(post)}
                                >
                                    <Image
                                        style={{width: 24, height: 20}}
                                        source={require('../../assets/images/share.png')}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.right}>
                            <View style={styles.centerView}>
                                <TouchableOpacity
                                    onPress={() => handleSavedPosts(post.id)}
                                >
                                    <Image
                                        style={{width: 25, height: 30}}
                                        source={post.saved_post
                                            ? require('../../assets/images/save-c.png')
                                            : require('../../assets/images/save.png')}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>


                    {/*<ReportOrBlockProfileModal*/}
                    {/*    isVisible={isReportOrBlockProfileModal}*/}
                    {/*    closeModal={closeReportOrBlockProfileModal}*/}
                    {/*    selectedModalPosition={selectedModalPosition}*/}
                    {/*    postId={selectedPostId}*/}
                    {/*    postType="post"*/}
                    {/*    blockUserID={selectedUserId}*/}
                    {/*    setDeletedId={setDeletedId}*/}
                    {/*    setDeletedPostType={setDeletedPostType}*/}
                    {/*/>*/}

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


                </View>

            </View>
        </View>
    );
}

const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 0,
        backgroundColor: '#ffffff',
    },
    contentContainer: {
        flexGrow: 1,
        flexDirection: 'column-reverse',
    },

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
        flexDirection: 'row',
        alignItems: 'flex-end'
    },
    iconsText: {
        marginLeft: 5,
        fontSize: 16,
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    // modalContent: {
    //     backgroundColor: 'white',
    //     maxHeight: '70%',
    //     minHeight: '16%',
    //     borderTopRightRadius: 20,
    //     borderTopLeftRadius: 20,
    //     paddingHorizontal: 20,
    //     paddingBottom: 20
    // },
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
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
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
export default PostDetailScreen;
