import React, {useContext, useEffect, useState} from "react";
import {Image, ScrollView, StyleSheet, Text, TouchableOpacity, Dimensions, View, TextInput, Alert} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import {useFocusEffect, useRoute} from "@react-navigation/native";
import {BASE_URL, SITE_URL} from "../../../config";
import ErrorModal from "../../../components/modals/ErrorModal";
import navigationService from "../../../navigation/NavigationService";
import axios from "axios";
import {AuthContext} from "../../../context/AuthContext";
import Loader from "../../../components/loader/Loader";
import SmallLoader from "../../../components/loader/SmallLoader";
import {shareItem} from "../../../components/share/ShareUtil";
import ReportOrBlockProfileModal from "../../../components/ReportOrBlockProfileModal";
import NavigationService from "../../../navigation/NavigationService";

const TopicDetailScreen = ({navigation}) => {
    const {userInfo} = useContext(AuthContext);
    const route = useRoute();
    const {topicId, userData: routeUserData, forum: routeForum} = route.params || {}; // Destructure from route.params

    const [forum, setForum] = useState(routeForum || []); // Use passed forum if available
    const [userData, setUserData] = useState(routeUserData || []); // Use passed userData if available

    console.log(topicId)

    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);

    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [deletedID, setDeletedId] = useState(null);
    const [deletedPostType, setDeletedPostType] = useState('');
    const [isTypeComment, setIsTypeComment] = useState('');


    const [comments, setComments] = useState([]);
    const [topicData, setTopicData] = useState([]);
    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useFocusEffect(
        React.useCallback(() => {
            getTopicDetail();
            getComments();
        }, [userInfo, deletedID, deletedPostType, topicId])
    );

    useEffect(() => {
        if (deletedID || deletedPostType) {

            setTimeout(() => {
                NavigationService.navigate('ForumDetail', {forumId: forum.id});
            }, 500);

            setDeletedId(null);
            setDeletedPostType('');
        }
    }, [deletedID, deletedPostType]);

    const getForumDetail = async (forumId) => {
        setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/forum/get/${forumId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    console.log(result.data)
                    const forumData = result.data[0];
                    setForum(forumData);
                    setIsLoading(false);
                }
            }else{
                setIsLoading(false);
            }
        } catch (error) {
            setIsLoading(false);

            openErrorModal('Something went wrong please try again.!');
        }
    };

    const userProfile = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/user/get`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    console.log(result.data)
                    setUserData(result.data[0]);
                    setIsLoading(false);
                }
            }
        } catch (error) {
            setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const openReportOrBlockProfileModal = (event, postId, userId, isTypeCommentPost = '') => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});

        setSelectedPostId(postId);
        setSelectedUserId(userId);

        if (isTypeCommentPost === 'comment') {
            setIsTypeComment('comment')
        } else {
            setIsTypeComment('topic')
        }

        setIsReportOrBlockProfileModal(true);
    }
    const closeReportOrBlockProfileModal = () => {
        setIsReportOrBlockProfileModal(false);
    }

    const totalThreadCount = Array.isArray(topicData.comments)
        ? topicData.comments.reduce((sum, comment) => sum + comment.threadCount, 0)
        : 0;
    // const totalThreadCount = 445;

    // console.log(totalThreadCount);
    const getTopicDetail = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/topic/get/${topicId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const topicDataResult = result.data[0];
                    console.log("topicData");
                    console.log(topicDataResult.forum_id);
                    getForumDetail(topicDataResult.forum_id);
                    userProfile();
                    setTopicData(topicDataResult);
                    setIsLiked(topicDataResult.likes.some(like => like.liked_by === userInfo.user.id));
                    setLikesCount(topicDataResult.likes_count);
                }
            }
            setIsLoading(false);
        } catch (error) {
            setIsLoading(false);

            openErrorModal('Something went wrong please try again.!');
        }
    };


    const handleLike = async () => {
        // setIsLoading(true);

        try {
            const formData = new FormData();
            formData.append('topic_id', topicId);

            const response = await axios.post(`${BASE_URL}/topicLikes/likeTopic`, formData, {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.status === 200) {
                const newIsLiked = !isLiked;
                setIsLiked(newIsLiked);
                setLikesCount(prevCount => newIsLiked ? prevCount + 1 : prevCount - 1);
            }
            setIsLoading(false);

        } catch (error) {
            setIsLoading(false);
            openErrorModal('Something went wrong while updating the like status. Please try again.');
        }
    };


    const getComments = async () => {
        setIsLoading(true);

        try {
            const response = await fetch(BASE_URL + `/topicComments/getAll/${topicId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    // Sort comments in descending order based on 'created_at' or 'id'
                    const sortedComments = result.data.sort((a, b) => {
                        return new Date(b.created_at) - new Date(a.created_at); // Assuming 'created_at' is a valid date string
                    });
                    setComments(sortedComments);
                }
                setIsLoading(false);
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
        <>{isLoading ? (
            <SmallLoader/>
        ) : (
            <View style={[styles.container]}>
                <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, appStyle.marginTopIosForBackBtn]}>
                    <View style={[appStyle.dFlexJS]}>
                        <TouchableOpacity
                            activeOpacity={1}
                            onPress={() => navigationService.navigate('ForumDetail', {forumId: forum.id})}
                        >
                            <Image
                                source={require('../../../assets/images/back.png')}
                                resizeMode="cover"
                                style={styles.back}
                            />
                        </TouchableOpacity>
                        <Text style={appStyle.pageHeading1}>Topic Detail</Text>
                    </View>
                </View>

                <ScrollView style={appStyle.flex} showsVerticalScrollIndicator={false}>

                    {/*<View style={appStyle.ps20}>*/}
                    <View>

                        <View style={[appStyle.px20, appStyle.ps20, appStyle.bottomBorder]}>
                            <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>

                                {
                                    topicData?.user && (
                                        <View style={styles.left}>
                                            <TouchableOpacity>
                                                <Image
                                                    style={[appStyle.userHW35]}
                                                    source={{uri: `${SITE_URL}${topicData?.user[0].profile_picture}`}}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                            <View style={{display: 'flex', marginLeft: 10}}>
                                                {topicData?.user && topicData.user.length > 0 && (
                                                    <Text
                                                        style={[appStyle.homeHeading2, appStyle.pt5]}>{topicData?.user[0].user_name}</Text>
                                                )}
                                            </View>
                                        </View>
                                    )
                                }

                                <View style={styles.right}>
                                    {/*<View style={styles.centerView}>*/}
                                    {/*    {(userInfo.user.id !== topic.user_id) && (*/}

                                    {/*        <TouchableOpacity*/}
                                    {/*            onPress={(event) => openReportOrBlockProfileModal(event, topic.id, topic.user_id)}*/}
                                    {/*        >*/}
                                    {/*            <Image*/}
                                    {/*                style={{width: 25, height: 35}}*/}
                                    {/*                source={require('../../../assets/images/three-dots.png')}*/}
                                    {/*                resizeMode="contain"*/}
                                    {/*            />*/}
                                    {/*        </TouchableOpacity>*/}
                                    {/*    )}*/}
                                    {/*</View>*/}
                                </View>
                            </View>

                            <View>
                                <Text style={appStyle.pageHeading1}>{topicData.name}</Text>
                                {topicData.description !== 'No data' && topicData.description !== '' && (
                                    <Text style={[appStyle.paraText, appStyle.ps10]}>
                                        {topicData.description}
                                    </Text>
                                )}
                            </View>

                            {
                                topicData.media && (
                                    <TouchableOpacity
                                        // onPress={() => navigationService.navigate('topic', {topic, userData})}
                                    >
                                        <View style={{alignItems: 'center', justifyContent: 'center'}}>

                                            <Image
                                                style={appStyle.forumFeedImage}
                                                source={{uri: `${SITE_URL}${topicData.media}`}}
                                                resizeMode="cover"
                                            />
                                        </View>
                                    </TouchableOpacity>
                                )}


                            <View style={[appStyle.dFlexJB, {marginTop: 25}]}>
                                <View style={styles.left}>
                                    <View style={[styles.iconsView, {alignItems: "center"}]}>
                                        <TouchableOpacity onPress={handleLike}>
                                            <Image
                                                style={isLiked ? {width: 24, height: 22} : {width: 23, height: 21}}
                                                source={isLiked ? require('../../../assets/images/active-heart.png') : require('../../../assets/images/heart.png')}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                        <Text style={styles.iconsText}>{likesCount}</Text>
                                    </View>
                                    <View style={styles.iconsView}>
                                        <TouchableOpacity>
                                            <Image
                                                style={{width: 27, height: 22}}
                                                source={require('../../../assets/images/messages.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                        <Text
                                            style={styles.iconsText}>{comments.length > 0 ? comments.length + totalThreadCount ?? 0 : '0'}</Text>
                                    </View>
                                    <View style={styles.iconsView}>
                                        <TouchableOpacity
                                            onPress={() => shareItem(topicData)}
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
                                    </View>
                                </View>
                            </View>

                        </View>
                    </View>

                    <View style={{backgroundColor: '#D5D5D5', paddingVertical: 4}}></View>

                    <View style={[appStyle.px20]}>
                        <Text style={[appStyle.label, appStyle.mt15]}>Comments</Text>

                        <View style={[styles.centerView, appStyle.ps20]}>
                            <View style={{flex: 0.2}}>
                                <View style={appStyle.forumUserView1}>
                                    {
                                        userData?.profile_picture && (
                                            <Image
                                                style={appStyle.forumUser1}
                                                source={{uri: `${SITE_URL}${userData?.profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                        )
                                    }

                                </View>
                            </View>
                            <View style={{flex: 0.8}}>
                                <TouchableOpacity
                                    onPress={() => navigationService.navigate('AddComment', {
                                        topic: topicData,
                                        userData,
                                        userInfo,
                                        forum
                                    })}
                                >
                                    <View style={[appStyle.dFlexJB, appStyle.searchBack]}>
                                        <View style={appStyle.dFlexJS}>

                                            <Text style={[appStyle.paraText, {paddingVertical: 12}]}>Add Comment</Text>
                                        </View>
                                        <View style={appStyle.dFlexJE}>
                                        </View>
                                    </View>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </View>

                    {
                        comments?.length > 0 && (
                            comments.map((comment, index) => (
                                <View key={index} style={[appStyle.px20, appStyle.ps10]}>
                                    <View style={appStyle.messageView}>
                                        <View style={[appStyle.dFlexJB]}>
                                            <View style={styles.left}>
                                                <TouchableOpacity>
                                                    <Image
                                                        style={{width: 45, height: 45, borderRadius: 50}}
                                                        source={{uri: `${SITE_URL}${comment.user[0].profile_picture}`}}
                                                        resizeMode="cover"
                                                    />
                                                </TouchableOpacity>
                                                <View style={{display: 'flex', marginLeft: 10}}>
                                                    <Text style={appStyle.homeHeading1}>{comment.user[0].user_name}</Text>
                                                    <Text style={{
                                                        color: '#aba3a3',
                                                        fontSize: 17
                                                    }}>{calculateTimeAgo(comment.created_at)}</Text>
                                                </View>
                                            </View>
                                            <View style={styles.right}>
                                                <View style={styles.centerView}>

                                                    {/*{(userInfo.user.id !== comment.created_by) && (*/}

                                                    {/*    <TouchableOpacity*/}
                                                    {/*        onPress={(event) => openReportOrBlockProfileModal(event, comment.id, comment.created_by, 'comment')}*/}
                                                    {/*    >*/}
                                                    {/*        <Image*/}
                                                    {/*            style={[appStyle.ml15, {width: 25, height: 32}]}*/}
                                                    {/*            source={require('../../../assets/images/three-dots.png')}*/}
                                                    {/*            resizeMode="contain"*/}
                                                    {/*        />*/}
                                                    {/*    </TouchableOpacity>*/}
                                                    {/*)}*/}
                                                </View>
                                            </View>
                                        </View>
                                        <Text style={[appStyle.paraText, appStyle.ps20]}>{comment.comment}</Text>

                                        <TouchableOpacity
                                            onPress={() => navigationService.navigate('ViewThreads', {
                                                topic: topicData,
                                                userData,
                                                userInfo,
                                                comment,
                                                forum
                                            })}
                                        >
                                            <View style={[appStyle.dFlexJB, appStyle.messageViewBottom]}>
                                                <View style={appStyle.dFlexJS}>
                                                    <Image
                                                        style={{width: 30, height: 25}}
                                                        source={require('../../../assets/images/messages.png')}
                                                        resizeMode="cover"
                                                    />
                                                    <Text style={appStyle.paraText}> View
                                                        Thread({comment.threadCount ?? '0'})</Text>
                                                </View>
                                                <View style={appStyle.dFlexJE}>

                                                    <Image
                                                        style={{width: 30, height: 25}}
                                                        source={require('../../../assets/images/chevron-left.png')}
                                                        resizeMode="cover"
                                                    />
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))
                        )
                    }

                </ScrollView>

                <ReportOrBlockProfileModal
                    isVisible={isReportOrBlockProfileModal}
                    closeModal={closeReportOrBlockProfileModal}
                    selectedModalPosition={selectedModalPosition}
                    postId={selectedPostId}
                    postType={isTypeComment}
                    blockUserID={selectedUserId}
                    setDeletedId={setDeletedId}
                    setDeletedPostType={setDeletedPostType}
                />

            </View>
        )}
        </>
    );
}

const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 30,
        backgroundColor: '#ffffff',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    left: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    right: {
        justifyContent: 'flex-end',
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
});
export default TopicDetailScreen;
