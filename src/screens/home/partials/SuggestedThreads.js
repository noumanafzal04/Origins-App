import React, {useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import NavigationService from "../../../navigation/NavigationService";
import {BASE_URL, SITE_URL} from "../../../config";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";
import navigationService from "../../../navigation/NavigationService";
import ReportOrBlockProfileModal from "../../../components/ReportOrBlockProfileModal";
import axios from "axios";
import {useFocusEffect} from "@react-navigation/native";

const SuggestedThreads = ({navigation, threadForums, userInfo}) => {
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);
    const [localForums, setLocalForums] = useState(threadForums || []); // Initialize correctly
    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [deletedID, setDeletedId] = useState(null);
    const [deletedPostType, setDeletedPostType] = useState('');

    const [likedState, setLikedState] = useState({}); // Stores likes per topic ID
    const [likesCount, setLikesCount] = useState(0);
    const [userData, setUserData] = useState([]);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');


    useEffect(() => {
        if (!threadForums?.latestPinnedTopic) return;

        if (threadForums.latestPinnedTopic.likes?.some(like => like.liked_by === userInfo.user.id)) {
            setIsLiked(true);
        }
        setLikesCount(threadForums.latestPinnedTopic.likes_count || 0);
    }, [threadForums]);


    // Initialize likedState on load based on userInfo and threadForums
    useEffect(() => {
        const initialLikedState = {};

        threadForums.forEach(forum => {
            if (forum.latestPinnedTopic) {
                // Check if user has liked this topic
                const isLiked = forum.latestPinnedTopic.likes?.some(like => like.liked_by === userInfo.user.id);
                const likesCount = forum.latestPinnedTopic.likes_count || 0;

                initialLikedState[forum.latestPinnedTopic.id] = {
                    isLiked: isLiked,
                    likesCount: likesCount,
                };
            }
        });

        setLikedState(initialLikedState); // Set the state
    }, [threadForums, userInfo]);


    useEffect(() => {
        setLocalForums(threadForums);
    }, [threadForums]);

    useEffect(() => {
        if (deletedID && deletedPostType) {
            filterForums();

            setTimeout(() => {
                setDeletedId(null);
                setDeletedPostType('');
            }, 1000);
        }
    }, [deletedID, deletedPostType]);


    const handleLike = async (topicId) => {
        try {
            // Find the current like state for this specific topic
            const currentLiked = likedState[topicId]?.isLiked || false;
            const currentCount = likedState[topicId]?.likesCount || 0;

            const response = await axios.post(
                `${BASE_URL}/topicLikes/likeTopic`,
                {topic_id: topicId},
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.status === 200) {
                setLikedState(prevState => ({
                    ...prevState,
                    [topicId]: {
                        isLiked: !currentLiked,
                        likesCount: currentLiked ? currentCount - 1 : currentCount + 1
                    }
                }));
            }
        } catch (error) {
            console.log("Error liking topic:", error);
        }
    };


    const filterForums = () => {
        setLocalForums(prevLocalForums => {
            if (deletedPostType === 'user') {
                return prevLocalForums.filter(forum => forum.created_by !== deletedID);
            } else if (deletedPostType === 'forum') {
                return prevLocalForums.filter(forum => forum.id !== deletedID);
            }
            return prevLocalForums;
        });
    };


    const handleSavedForum = async (forumId) => {
        try {
            // Update local state to toggle saved_forum status
            const updatedForums = localForums.map(forum => {
                if (forum.id === forumId) {
                    const newSavedStatus = !forum.saved_forum; // Toggle the saved_forum
                    return {...forum, saved_forum: newSavedStatus}; // Return updated forum object
                }
                return forum;
            });
            setLocalForums(updatedForums);
            const type = "forum";
            await savePost(type, forumId, userInfo);
        } catch (error) {
            console.log(error.message);
        }
    };

    const openReportOrBlockProfileModal = (event, postId, userId) => {

        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});

        setSelectedPostId(postId);
        setSelectedUserId(userId);
        setIsReportOrBlockProfileModal(true);
    }
    const closeReportOrBlockProfileModal = () => {
        setIsReportOrBlockProfileModal(false);
    }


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

    useFocusEffect(
        React.useCallback(() => {
            if (userInfo) {
                userProfile();
            }
        }, [userInfo])
    );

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

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    // useFocusEffect(
    //     React.useCallback(() => {
    //         getSavedForums();
    //     }, [userInfo])
    // );
    //
    // const getSavedForums = async () => {
    //     try {
    //         const response = await fetch(BASE_URL + `/savedItems/getSavedForums`, {
    //             method: 'GET',
    //             headers: {
    //                 Authorization: `Bearer ${userInfo.token}`,
    //                 'Content-Type': 'application/json',
    //             }
    //         });
    //
    //         if (response.status === 200) {
    //             const result = await response.json();
    //             // console.log(result.data)
    //             if (result && result.data && Array.isArray(result.data.forums)) {
    //                 const savedForumIds = result.data.forums.map(forum => forum.id);
    //                 setSavedForums(savedForumIds);
    //             } else {
    //                 setSavedForums([]);
    //             }
    //         } else {
    //             setSavedForums([]);
    //         }
    //     } catch (error) {
    //         setSavedForums([]); // Handle fetch error
    //         console.log('Something went wrong, please try again.');
    //     }
    // };


    // const handleSavedForum = async (forumId) => {
    //     try {
    //         const type = "forum";
    //         const isAlreadySaved = savedForums.includes(forumId);
    //         const result = await savePost(type, forumId, userInfo);
    //         if (isAlreadySaved) {
    //             setSavedForums(prevState => prevState.filter(id => id !== forumId));
    //         } else {
    //             setSavedForums(prevState => [...prevState, forumId]);
    //         }
    //     } catch (error) {
    //         console.log(error.message);
    //     }
    // };


    const hasUserLiked = (likes, userId) => {
        return likes.some(like => like.liked_by === userId);
    };

    return (
        <>
            {localForums.map((forum, index) => (

                <View key={index} style={[appStyle.suggestedThreads2, {marginTop: 20, paddingVertical: 20}]}>
                    <View style={[appStyle.dFlexJB, {marginBottom: 10, paddingHorizontal: 20}]}>
                        <View style={styles.left}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (userInfo.user.id === forum.created_by) {
                                        navigationService.navigate('Profile', {
                                            userId: userInfo.user.id,
                                            userInfo
                                        });
                                    } else {
                                        navigationService.navigate('ConnectionProfile', {
                                            userId: forum.created_by,
                                            userInfo
                                        });
                                    }
                                }}
                            >
                                <Image
                                    style={{width: 45, height: 45, borderRadius: 50}}
                                    source={{uri: `${SITE_URL}${forum.user[0].profile_picture}`}}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <View style={{display: 'flex', marginLeft: 10}}>
                                <TouchableOpacity
                                    onPress={() => {
                                        if (userInfo.user.id === forum.created_by) {
                                            navigationService.navigate('Profile', {
                                                userId: userInfo.user.id,
                                                userInfo
                                            });
                                        } else {
                                            navigationService.navigate('ConnectionProfile', {
                                                userId: forum.created_by,
                                                userInfo
                                            });
                                        }
                                    }}
                                >
                                    <Text style={appStyle.homeHeading1}>{forum?.user[0].user_name ?? 'username'}</Text>
                                </TouchableOpacity>
                                <Text style={{color: '#6EB1FF', fontSize: 16}}>Pinned <Text
                                    style={{
                                        color: '#aba3a3',
                                        fontSize: 16
                                    }}>.{calculateTimeAgo(forum.created_at)}</Text></Text>
                            </View>
                        </View>
                        <View style={styles.right}>
                            <View style={styles.centerView}>
                                {(userInfo.user.id !== forum.created_by) && (
                                    <TouchableOpacity
                                        style={[styles.left]}
                                        onPress={(event) => openReportOrBlockProfileModal(event, forum.id, forum.created_by)}
                                    >
                                        <Image
                                            style={{width: 28, height: 38}}
                                            source={require('../../../assets/images/three-dots.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                )}

                            </View>
                        </View>
                    </View>

                    <View>
                        {/*<Text style={styles.feedTags}>#office #officeculture</Text>*/}
                    </View>

                    <View style={{paddingHorizontal: 20}}>
                        <TouchableOpacity
                            onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                        >
                            <View style={styles.forumSection}>
                                <View style={styles.left}>
                                    <TouchableOpacity>
                                        <Image
                                            style={{width: 50, height: 50, borderRadius: 50}}
                                            source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                    <View style={{display: 'flex', marginLeft: 10}}>
                                        <Text style={{color: '#aba3a3', fontSize: 16, fontWeight: '600'}}>FORUM</Text>
                                        <Text style={appStyle.homeHeading1}>{forum.title}</Text>
                                    </View>
                                </View>
                            </View>

                        </TouchableOpacity>
                    </View>

                    {
                        forum?.latestPinnedTopic && (
                            <View>
                                <View style={{backgroundColor: '#f2f4fb', paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderColor: '#aba3a3'}}>
                                    <TouchableOpacity
                                        onPress={() => navigationService.navigate('TopicDetail', {
                                            topic: forum?.latestPinnedTopic,
                                            userData: userData,
                                            forum: forum
                                        })}
                                    >
                                        <Text style={{
                                            color: '#aba3a3',
                                            fontSize: 16,
                                            fontWeight: '600',
                                            marginBottom: 10
                                        }}>TOPIC</Text>
                                        <Text style={[appStyle.homeHeading1, {marginBottom: 10}]}>
                                            {forum?.latestPinnedTopic?.name ?? ''}
                                        </Text>
                                        <View style={styles.left}>
                                            <TouchableOpacity>
                                                <Image
                                                    style={{width: 28, height: 28, borderRadius: 50}}
                                                    source={{uri: `${SITE_URL}${forum.latestPinnedTopic.user[0].profile_picture}`}}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                            <View style={{marginLeft: 10}}>
                                                <Text style={{
                                                    color: '#aba3a3',
                                                    fontSize: 16,
                                                    fontWeight: '600',
                                                    marginTop: 2
                                                }}>{forum?.latestPinnedTopic?.user[0].user_name ?? 'username'}</Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                </View>


                                <View style={[appStyle.dFlexJB, {marginTop: 20, paddingHorizontal: 20}]}>
                                    <View style={styles.left}>
                                        <View style={[styles.iconsView, {alignItems: "center"}]}>
                                            <TouchableOpacity onPress={() => handleLike(forum.latestPinnedTopic.id)}>
                                                <Image
                                                    style={likedState[forum.latestPinnedTopic.id]?.isLiked ? {
                                                        width: 24,
                                                        height: 22
                                                    } : {width: 23, height: 21}}
                                                    source={likedState[forum.latestPinnedTopic.id]?.isLiked
                                                        ? require('../../../assets/images/active-heart.png')
                                                        : require('../../../assets/images/heart.png')}
                                                    resizeMode="contain"
                                                />
                                            </TouchableOpacity>

                                            <Text style={styles.iconsText}>
                                                {likedState[forum.latestPinnedTopic.id]?.likesCount ?? forum.latestPinnedTopic.likes_count}
                                            </Text>
                                        </View>

                                        <View style={styles.iconsView}>
                                            <TouchableOpacity

                                                // onPress={() => navigationService.navigate('TopicDetail', {
                                                //     topic: forum.latestPinnedTopic,
                                                //     userData: userInfo.user,
                                                //     forum
                                                // })}

                                                onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                                            >
                                                <Image
                                                    style={{width: 27, height: 22}}
                                                    source={require('../../../assets/images/messages.png')}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                            <Text style={styles.iconsText}>{forum.latestPinnedTopic.comments_count}</Text>
                                        </View>
                                        <View style={styles.iconsView}>
                                            <TouchableOpacity
                                                onPress={() => shareItem(forum?.latestPinnedTopic)}
                                            >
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
                                            <TouchableOpacity
                                                onPress={() => handleSavedForum(forum.id)}
                                            >
                                                <Image
                                                    style={{width: 25, height: 30, marginLeft: 15}}
                                                    source={forum.saved_forum
                                                        ? require('../../../assets/images/save-active.png')
                                                        : require('../../../assets/images/save.png')}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        )
                    }


                </View>

            ))}


            <ReportOrBlockProfileModal
                isVisible={isReportOrBlockProfileModal}
                closeModal={closeReportOrBlockProfileModal}
                selectedModalPosition={selectedModalPosition}
                postId={selectedPostId}
                postType="forum"
                blockUserID={selectedUserId}
                setDeletedId={setDeletedId}
                setDeletedPostType={setDeletedPostType}
            />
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
    feedTags: {
        marginTop: 10,
        color: '#6EB1FF',
        fontSize: 16,
        fontWeight: '800',
    },
    forumSection: {
        marginLeft: -20,
        marginRight: -20,
        marginTop: 20,
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderTopColor: '#aba3a3',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderBottomColor: '#aba3a3',
    },
    topicSection: {
        paddingVertical: 15,
    },
    topicSectionGray: {
        paddingVertical: 20,
        marginHorizontal: -20,
        paddingHorizontal: 20,
        backgroundColor: '#F2F4FB',
        borderBottomWidth: 1,
        borderBottomColor: '#aba3a3',
    },
    threadSection: {
        backgroundColor: '#F2F4FB',
        // backgroundColor:'#EFEEEE',
        marginLeft: -20,
        marginRight: -20,
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderTopColor: '#aba3a3',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderBottomColor: '#aba3a3',
    },
    threadInnerSection: {
        marginTop: 10,
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 20,
    },
    innerSectionTop: {
        backgroundColor: '#EFEEEE',
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#aba3a3',
        // borderColor: '#aba3a3',
    },
    innerSectionBottom: {},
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
    threadPara: {
        color: '#a29d9d',
        fontSize: 16,
        fontWeight: '600',
    },
    threadViewPara: {
        textAlign: 'center',
        marginTop: 5,
        color: '#6EB1FF',
        fontSize: 18,
        fontWeight: '400',
    },
});

export default SuggestedThreads;
