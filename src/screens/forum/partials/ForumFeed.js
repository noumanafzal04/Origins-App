import React, {useEffect, useState} from 'react';
import {Alert, Dimensions, Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import navigationService from "../../../navigation/NavigationService";
import axios from "axios";
import {shareItem} from "../../../components/share/ShareUtil";
import ReportOrBlockProfileModal from "../../../components/ReportOrBlockProfileModal";

const ForumFeed = ({navigation, topics, userData, userInfo, setIsPinned, forum}) => {
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);
    const [localData, setLocalData] = useState(topics);

    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);

    const [deletedID, setDeletedId] = useState(null);
    const [deletedPostType, setDeletedPostType] = useState('');

    const [likeStatus, setLikeStatus] = useState({});
    const [likesCount, setLikesCount] = useState({});


    useEffect(() => {
        initializeLikeStatus();
    }, [localData]);


    useEffect(() => {
        if (deletedID && deletedPostType) {
            if (deletedPostType === 'topic') {
                console.log("Removing topic with ID:", deletedID);
                setLocalData(prevData => prevData.filter(topic => topic.id !== deletedID));
            } else if (deletedPostType === '' && deletedID) {
                console.log("Removing all topics for user ID:", deletedID);
                setLocalData(prevData => prevData.filter(topic => topic.user_id !== deletedID));
            }
            setDeletedId(null);
            setDeletedPostType('');
        }
    }, [deletedID, deletedPostType]);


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

    const initializeLikeStatus = () => {
        const initialLikeStatus = {};
        const initialLikesCount = {};
        localData.forEach(topic => {
            initialLikeStatus[topic.id] = topic.likes?.some(like => like.liked_by === userInfo.user.id) || false;
            initialLikesCount[topic.id] = topic.likes_count || 0;
        });
        setLikeStatus(initialLikeStatus);
        setLikesCount(initialLikesCount);
    };

    const checkLikeTopicExist = async (postId) => {
        try {
            const response = await fetch(BASE_URL + `/topicLikes/getTopicLikes/${postId}`, {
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
        return false;
    };

    const handleLike = async (topicId) => {
        try {
            if (topicId) {
                const formData = new FormData();
                formData.append('topic_id', topicId);

                const response = await axios.post(`${BASE_URL}/topicLikes/likeTopic`, formData, {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                });

                if (response.status === 200) {
                    console.log("Post Like Successfully...");
                    const isLiked = await checkLikeTopicExist(topicId);
                    setLikeStatus(prevStatus => ({
                        ...prevStatus,
                        [topicId]: isLiked
                    }));

                    setLikesCount(prevCount => ({
                        ...prevCount,
                        [topicId]: isLiked ? prevCount[topicId] + 1 : prevCount[topicId] - 1
                    }));
                }
            } else {
                Alert.alert('Error', 'Something went wrong please try again.');
            }
        } catch (error) {
            console.log("Something went wrong please try again.!")
        }
    };

    const handlePinned = async (topicId) => {
        // Optimistically update the local UI
        setLocalData(prevData =>
            prevData.map(topic =>
                topic.id === topicId
                    ? { ...topic, pinned: topic.pinned === 1 ? 0 : 1 } // Toggle pinned state
                    : topic
            )
        );

        try {
            const response = await fetch(BASE_URL + `/topic/pinTopic/${topicId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    console.log("Pinned status updated successfully on backend:", result.data);
                }
            } else {
                // If backend fails, revert the optimistic update
                setLocalData(prevData =>
                    prevData.map(topic =>
                        topic.id === topicId
                            ? { ...topic, pinned: topic.pinned === 1 ? 0 : 1 } // Revert pinned state
                            : topic
                    )
                );
                console.log('Failed to update backend');
            }
        } catch (error) {
            console.error('Error updating pinned status:', error);

            // Revert the optimistic update on error
            setLocalData(prevData =>
                prevData.map(topic =>
                    topic.id === topicId
                        ? { ...topic, pinned: topic.pinned === 1 ? 0 : 1 } // Revert pinned state
                        : topic
                )
            );
        }
    };

    return (
        <View style={{marginBottom: localData.length < 2 ? 150 : 0,paddingBottom: localData.length < 2 ? 100 : 0}}>
            {
                localData.map((topic, index) => (
                    <View key={index} style={[appStyle.px20, appStyle.ps20, appStyle.bottomBorder]}>
                        <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                            <View style={styles.left}>
                                <TouchableOpacity
                                    onPress={() => navigationService.navigate('TopicDetail', {topic, userData, forum})}
                                >
                                    <Text style={appStyle.pageHeading3}>{topic.name}</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.right]}>
                                <View style={styles.centerView}>
                                    <TouchableOpacity
                                        onPress={() => handlePinned(topic.id)}>
                                        {/*<Text>*/}
                                        {topic.pinned === 1 ? (
                                            <Image
                                                style={{width: 27, height: 32}}
                                                source={require('../../../assets/images/pinned-active.png')}
                                                resizeMode="contain"
                                            />
                                        ) : (
                                            <Image
                                                style={{width: 27, height: 32}}
                                                source={require('../../../assets/images/pinned-push.png')}
                                                resizeMode="contain"
                                            />
                                        )}

                                        {/*</Text>*/}

                                    </TouchableOpacity>
                                    {/*{(userInfo.user.id !== topic.user_id) && (*/}
                                        <TouchableOpacity
                                            onPress={(event) => openReportOrBlockProfileModal(event, topic.id, topic.user_id)}
                                        >
                                            <Image
                                                style={{width: 10, height: 20, marginLeft: 18}}
                                                source={require('../../../assets/images/three-dots.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                    {/*// )}*/}
                                </View>
                            </View>
                        </View>

                        <View style={[appStyle.dFlexJS, appStyle.alignItemCenter]}>

                            <TouchableOpacity>
                                <Image
                                    style={[appStyle.userHW350]}
                                    source={{uri: `${SITE_URL}${topic.user[0].profile_picture}`}}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <View style={{display: 'flex', marginLeft: 10}}>
                                <Text style={[appStyle.homeHeading222, appStyle.pt5]}>{topic.user[0].user_name}</Text>
                            </View>
                        </View>
                        <View>
                            {topic.description !== 'No data' && topic.description !== '' && (

                                <Text style={[appStyle.paraText, appStyle.ps10, {
                                    color: '#00000080',
                                    fontWeight: '400',
                                    marginBottom: 2
                                }]}>
                                    {topic.description}
                                </Text>
                            )}
                        </View>

                        {
                            topic.media && (
                                <TouchableOpacity
                                    onPress={() => navigationService.navigate('TopicDetail', {topic, userData, forum})}
                                >
                                    <View style={{alignItems: 'center', justifyContent: 'center'}}>

                                        <Image
                                            style={appStyle.forumFeedImage}
                                            source={{uri: `${SITE_URL}${topic.media}`}}
                                            resizeMode="cover"
                                        />
                                    </View>
                                </TouchableOpacity>
                            )
                        }


                        <View style={[appStyle.dFlexJB, appStyle.alignItemCenter, {marginTop: 25}]}>
                            <View style={styles.left}>

                                <View style={styles.iconsView}>
                                    <TouchableOpacity
                                        onPress={() => handleLike(topic.id)}
                                    >
                                        <Image
                                            // style={{width: 24, height: 22}}
                                            style={likeStatus[topic.id] ? {width: 24, height: 22} : {
                                                width: 23,
                                                height: 21
                                            }}
                                            source={likeStatus[topic.id] ? require('../../../assets/images/active-heart.png') : require('../../../assets/images/heart.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                    <Text
                                        style={styles.iconsText}>
                                        {likesCount[topic.id] || 0}
                                    </Text>
                                </View>

                                <View style={styles.iconsView}>
                                    <TouchableOpacity
                                        onPress={() => navigationService.navigate('TopicDetail', {
                                            topic,
                                            userData,
                                            forum
                                        })}

                                    >
                                        <Image
                                            style={{width: 27, height: 23}}
                                            source={require('../../../assets/images/messages.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                    <Text style={styles.iconsText}>{topic.comments_count ?? '0'}</Text>
                                </View>
                                <View style={styles.iconsView}>
                                    <TouchableOpacity
                                        onPress={() => shareItem(topic)}
                                    >
                                        <Image
                                            style={{width: 24, height: 22}}
                                            source={require('../../../assets/images/share.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={styles.right}>
                                <View style={styles.centerView}>
                                    {/*<TouchableOpacity>*/}
                                    {/*    <Image*/}
                                    {/*        style={{width: 25, height: 30}}*/}
                                    {/*        source={require('../../../assets/images/save.png')}*/}
                                    {/*        resizeMode="cover"*/}
                                    {/*    />*/}
                                    {/*</TouchableOpacity>*/}
                                </View>
                            </View>
                        </View>

                    </View>
                ))
            }


            <ReportOrBlockProfileModal
                isVisible={isReportOrBlockProfileModal}
                closeModal={closeReportOrBlockProfileModal}
                selectedModalPosition={selectedModalPosition}
                postId={selectedPostId}
                postType="topic"
                blockUserID={selectedUserId}
                setDeletedId={setDeletedId}
                setDeletedPostType={setDeletedPostType}
            />
        </View>
    )
}
const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({

    left: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    right: {
        justifyContent: 'flex-end',
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    feedPara: {
        color: '#aba3a3',
        fontSize: 15,
        fontWeight: '600',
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
});

export default ForumFeed;
