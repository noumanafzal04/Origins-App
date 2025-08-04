import React, {useCallback, useContext, useEffect, useRef, useState} from "react";
import {Button, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {BASE_URL, SITE_URL} from "../../config";
import {useFocusEffect} from "@react-navigation/native";
import ErrorModal from "../../components/modals/ErrorModal";
import NavigationService from "../../navigation/NavigationService";
import {getAllTypePostByUser} from "../forum/services/forumServices";
import SuggestedFeeds from "../profile/partials/SuggestedFeeds";
import SuggestedForums from "../profile/partials/SuggestedForums";
import SuggestedEvents from "../profile/partials/SuggestedEvents";
import {checkIsConnectionFunc} from "./services/checkIsConnection";
import {handleSendConnectionRequest} from "./services/SendRequestConnection";
import {handleAcceptRequest} from "./services/AcceptRequest";
import {handleDeclineRequest} from "./services/DeclineRequest";
import navigationService from "../../navigation/NavigationService";
import SmallLoader from "../../components/loader/SmallLoader";
import {BlurView} from "@react-native-community/blur";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const ConnectionProfile = ({navigation, route}) => {
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isFilterModal, setIsFilterModal] = useState(false);
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);
    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const [filterActiveTab, setFilterActiveTab] = useState('posts');
    const [userID, setUserID] = useState('');
    const [userData, setUserData] = useState([]);
    const [userConnections, setUserConnections] = useState([]);
    const [checkIsConnection, setCheckIsConnection] = useState([]);
    const [acceptRequest, setAcceptRequest] = useState(false);
    const [declineRequest, setDeclineRequest] = useState(false);
    const [requestSend, setRequestSend] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);

    const [isLoadingUserData, setIsLoadingUserData] = useState(false);
    const [isLoadingContent, setIsLoadingContent] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const {userId, userInfo, isFromHome} = route.params;


    const [posts, setPosts] = useState([]);
    const [events, setEvents] = useState([]);
    const [forums, setForums] = useState([]);

    const [isLoadingPosts, setIsLoadingPosts] = useState(false);
    const [isLoadingForums, setIsLoadingForums] = useState(false);
    const [isLoadingEvents, setIsLoadingEvents] = useState(false);


    const [currentPostsPage, setCurrentPostsPage] = useState(1);
    const [currentForumsPage, setCurrentForumsPage] = useState(1);
    const [currentEventsPage, setCurrentEventsPage] = useState(1);
    const [hasMorePosts, setHasMorePosts] = useState(true);
    const [hasMoreForums, setHasMoreForums] = useState(true);
    const [hasMoreEvents, setHasMoreEvents] = useState(true);

    useFocusEffect(
        useCallback(() => {
            const fetchUserData = async () => {
                setIsLoadingUserData(true);
                try {
                    await userProfile();
                    await delay(300);
                    await getUserConnections();
                } catch (error) {
                    setIsLoadingUserData(false);
                    console.error('Error fetching user data:', error);
                } finally {
                    setIsLoadingUserData(false);
                }
            };

            fetchUserData();
        }, [userId])
    );


    const fetchPosts = async (page) => {
        setIsLoadingPosts(true);
        try {
            const result = await getAllTypePostByUser(userInfo, openErrorModal, userId, page, 'posts');
            if (result && result.data && result.data.posts) {
                const postsData = result.data.posts.data || [];
                setPosts(prevPosts => {
                    // Append new posts, avoiding duplicates
                    const newPosts = postsData.filter(newPost => !prevPosts.some(post => post.id === newPost.id));
                    return [...prevPosts, ...newPosts];
                });
                setHasMorePosts(result.data.posts.current_page < result.data.posts.last_page);  // Check if more pages are available
            }
        } catch (error) {
            console.error("Error fetching posts:", error);
        } finally {
            setIsLoadingPosts(false);
        }
    };

    const fetchForums = async (page) => {
        setIsLoadingForums(true);
        try {
            const result = await getAllTypePostByUser(userInfo, openErrorModal, userId, page, 'forums');
            if (result && result.data && result.data.forums) {
                const forumsData = result.data.forums.data || [];
                setForums(prevForums => {
                    // Append new forums, avoiding duplicates
                    const newForums = forumsData.filter(newForum => !prevForums.some(forum => forum.id === newForum.id));
                    return [...prevForums, ...newForums];
                });
                setHasMoreForums(result.data.forums.current_page < result.data.forums.last_page);  // Check if more pages are available
            }
        } catch (error) {
            console.error("Error fetching forums:", error);
        } finally {
            setIsLoadingForums(false);
        }
    };

    const fetchEvents = async (page) => {
        setIsLoadingEvents(true);
        try {
            const result = await getAllTypePostByUser(userInfo, openErrorModal, userId, page, 'events');
            if (result && result.data && result.data.events) {
                const eventsData = result.data.events.data || [];
                setEvents(prevEvents => {
                    // Append new events, avoiding duplicates
                    const newEvents = eventsData.filter(newEvent => !prevEvents.some(event => event.id === newEvent.id));
                    return [...prevEvents, ...newEvents];
                });
                setHasMoreEvents(result.data.events.current_page < result.data.events.last_page);  // Check if more pages are available
            }
        } catch (error) {
            console.error("Error fetching events:", error);
        } finally {
            setIsLoadingEvents(false);
        }
    };


    useEffect(() => {
        setPosts([]);   // Clear previously loaded posts
        setForums([]);  // Clear previously loaded forums
        setEvents([]);  // Clear previously loaded events

        setCurrentPostsPage(1);    // Reset current posts page
        setCurrentForumsPage(1);   // Reset current forums page
        setCurrentEventsPage(1);   // Reset current events page

        setHasMorePosts(true);     // Reset the flag for loading more posts
        setHasMoreForums(true);    // Reset the flag for loading more forums
        setHasMoreEvents(true);    // Reset the flag for loading more events

        // Fetch the first page of posts, forums, and events
        fetchPosts(1);   // Fetch the first page of posts
        fetchForums(1);  // Fetch the first page of forums
        fetchEvents(1);  // Fetch the first page of events
    }, [userId]);


    // Load more posts
    const loadMorePosts = () => {
        if (hasMorePosts && !isLoadingPosts) {
            setCurrentPostsPage(prevPage => {
                const nextPage = prevPage + 1;
                fetchPosts(nextPage);  // Fetch the next page of posts
                return nextPage;  // Update the current page
            });
        }
    };


    const loadMoreForums = () => {
        if (hasMoreForums && !isLoadingForums) {
            setCurrentForumsPage(prevPage => {
                const nextPage = prevPage + 1;
                fetchForums(nextPage);  // Fetch the next page of forums
                return nextPage;  // Update the current page
            });
        }
    };


    const loadMoreEvents = () => {
        if (hasMoreEvents && !isLoadingEvents) {
            setCurrentEventsPage(prevPage => {
                const nextPage = prevPage + 1;
                fetchEvents(nextPage);  // Fetch the next page of events
                return nextPage;  // Update the current page
            });
        }
    };


    useFocusEffect(
        React.useCallback(() => {
            checkIsConnectionFunc(userInfo, setCheckIsConnection, userId, openErrorModal);
        }, [userId, userInfo, acceptRequest, declineRequest, requestSend])
    );

    const handleSendRequest = (receiverId) => {
        setRequestSend(false);
        handleSendConnectionRequest(receiverId, userInfo, setRequestSend);
    };

    const handleAcceptRequestFunc = (user_id) => {
        setAcceptRequest(false);
        handleAcceptRequest(user_id, userInfo, setAcceptRequest);
    };

    const handleDeclinRequest = (user_id) => {
        setDeclineRequest(false);
        handleDeclineRequest(user_id, userInfo, setDeclineRequest);
    };

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleTabPress = async (tab) => {
        setFilterActiveTab(tab);
    };
    const tabStyles = (tab) => {
        return {
            backgroundColor: filterActiveTab === tab ? '#6EB1FF' : '#F7F7F7',
            borderColor: filterActiveTab === tab ? '#6EB1FF' : '#898989',
            marginRight: 10,
            paddingHorizontal: 35,
            paddingVertical: 8,
            borderWidth: 1,
            borderRadius: 30,
        };
    };

    const textStyles = (tab) => {
        return {
            color: filterActiveTab === tab ? '#fff' : '#898989',
            fontSize: 14,
            fontWeight: '600',
        };
    };

    const userProfile = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/getUserProfile/${userId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    // console.log(result.data)
                    setUserData(result.data[0]);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };

    const getUserConnections = async () => {
        try {
            const response = await fetch(BASE_URL + `/connection/getUserFriends/${userId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserConnections(result.data);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };

    const itemRef = useRef(null);
    const openReportOrBlockProfileModal = (event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setIsReportOrBlockProfileModal(true);
    }


    const renderConnectionButton = () => {

        if (checkIsConnection && checkIsConnection.length > 0) {
            const connection = checkIsConnection[0]; // Assuming checkIsConnection is an array with a single object


            const {sender_id, receiver_id, request_status} = connection;

            if (sender_id === userInfo.user.id && receiver_id === userId && request_status === 0) {
                return (
                    <TouchableOpacity style={[styles.connectBtn, {backgroundColor: "#A6A6A6"}]}
                                      onPress={() => handleSendRequest(userId)}
                    >
                        <Text style={styles.connectBtnText}>Requested</Text>
                    </TouchableOpacity>
                );
            } else if (sender_id === userId && receiver_id === userInfo.user.id && request_status === 0) {
                return (
                    <View style={[appStyle.dFlexJB]}>
                        <TouchableOpacity
                            onPress={() => handleAcceptRequestFunc(userId)}

                            style={styles.connectBtn}>
                            <Text style={styles.connectBtnText}>Accept</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => handleDeclinRequest(userId)}
                            style={[styles.declinetBtn, {marginLeft: 5}]}>
                            <Text style={styles.declineBtnText}>Decline</Text>
                        </TouchableOpacity>
                    </View>
                );
            } else if (request_status === 1) {
                return (
                    <TouchableOpacity style={styles.connectBtn}

                                      onPress={() => navigationService.navigate('ChatView', {userId, userInfo})}
                    >
                        <Text style={styles.connectBtnText}>Message</Text>
                    </TouchableOpacity>
                );
            } else {
                return (
                    <TouchableOpacity style={styles.connectBtn}
                                      onPress={() => handleSendRequest(userId)}
                    >
                        <Text style={styles.connectBtnText}
                        >Connect</Text>
                    </TouchableOpacity>
                );
            }

        }

        return (
            <TouchableOpacity style={styles.connectBtn}>
                <Text style={styles.connectBtnText}
                      onPress={() => handleSendRequest(userId)}

                >Connect</Text>
            </TouchableOpacity>
        );
    };


    const shouldRestrictView = checkIsConnection.length === 0 || checkIsConnection[0].request_status === 0;

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }
    return (
        <View style={[styles.container]}>
            {(isLoadingUserData || isLoadingContent) && (
                <SmallLoader/>
            )}

            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, {
                backgroundColor: '#ffffff',
                paddingVertical: 25,
                marginBottom: 0
            }]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>


                    <TouchableOpacity
                        onPress={() => {
                            if (isFromHome === 1) {
                                NavigationService.navigate('HomeIndex');
                            } else {
                                navigation.goBack()
                            }
                        }}


                        // onPress={() => navigation.goBack()}

                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Back</Text>
                </View>
            </View>

            {/*<Text>isFromHome {isFromHome ? isFromHome : ' No data'}</Text>*/}
            {/*<Text>userid : {userId ? userId : ' No data'}</Text>*/}
            {/*<Text>currentUserId {currentUserId ?? ' No data'}</Text>*/}
            {/*<Text>previousUserId {previousUserId === null ? 'null' : previousUserId}</Text>*/}

            <ScrollView style={{flex: 1, paddingTop: 15}}>


                {/*Profile Image Section*/}
                <View style={[appStyle.px20, appStyle.ps10]}>
                    <View style={appStyle.dFlexJB}>
                        <View style={[appStyle.flex25]}>
                            <Image
                                style={appStyle.userHW100}
                                source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                resizeMode="cover"
                            />
                        </View>
                        <View style={[appStyle.flex75, appStyle.ml10]}>
                            <Text style={[appStyle.pageHeading1, appStyle.mb5]}>{userData.name}</Text>
                            {
                                userData?.user_name && (
                                    <Text style={[styles.streetText, {flex: 1, marginBottom: 10}]}>
                                        {userData.user_name ?? ''}
                                    </Text>
                                )
                            }
                            {
                                userData.origins?.length > 0 && (
                                    userData.origins && userData.origins.slice(0, 2).map((origin, index) => (
                                        <View key={index}
                                              style={[appStyle.dFlexJBNC, appStyle.ps3, {alignItems: "center", flex: 1}]}>
                                            <View style={[appStyle.flex6, {flex: 1}]}>
                                                <View style={[appStyle.dFlex, {alignItems: 'center', flex: 1}]}>
                                                    <Image
                                                        style={appStyle.userHW25}
                                                        source={require('../../assets/images/globe.png')}
                                                        resizeMode="cover"
                                                    />
                                                    <Text style={[styles.streetText, appStyle.ml5, {flex: 1}]}>
                                                        {origin.city?.name}
                                                        {origin.country_id === 233 && `, ${origin.state?.name}`}
                                                        {`, ${origin.country?.name}`}
                                                    </Text>

                                                </View>
                                            </View>
                                            <View style={[appStyle.flex4, appStyle.dFlex, {
                                                // alignItems: 'center',
                                                justifyContent: 'flex-start',
                                                // paddingLeft: 20,
                                                width: 350
                                            }]}>
                                                {/*<Text style={[styles.borderLeft]}></Text>*/}
                                                <Text style={[styles.streetText]}><Text style={{color: '#6EB1FF'}}>| </Text>Origin</Text>
                                            </View>
                                        </View>
                                    )))
                            }

                            {userData.residence && userData.residence[0] && (
                                <View style={[appStyle.dFlexJBNC, appStyle.ps3, {alignItems: "center", flex: 1}]}>
                                    <View style={[appStyle.flex6, {flex: 1}]}>
                                        <View style={[appStyle.dFlex, {alignItems: 'center'}]}>
                                            <Image
                                                style={{width: 20, height: 25}}
                                                source={require('../../assets/images/Group.png')}
                                                resizeMode="cover"
                                            />
                                            <Text style={[styles.streetText, appStyle.ml10, {flex: 1}]}>
                                                {userData.residence[0]?.city?.name}
                                                {userData.residence[0]?.country_id === 233 && `, ${userData.residence[0]?.state?.name}`}
                                                {`, ${userData.residence[0]?.country?.name}`}
                                            </Text>

                                        </View>
                                    </View>
                                    <View style={[appStyle.flex4, appStyle.dFlex, {
                                        // alignItems: 'center',
                                        justifyContent: 'flex-start',
                                        // paddingLeft: 20,
                                        width: 350
                                    }]}>
                                        {/*<Text style={[styles.borderLeft]}></Text>*/}
                                        {/*<Text style={[styles.streetText]}>Residence</Text>*/}
                                        {/*<View style={[{flexDirection: "row", alignItems:"center"}]}><Text style={{color: '#6EB1FF'}}>| </Text><Text style={styles.streetText}>Residence</Text></View>*/}
                                        <Text style={[styles.streetText]}><Text style={{color: '#6EB1FF'}}>| </Text>Residence</Text>
                                    </View>
                                </View>
                            )}

                            <View style={[appStyle.dFlexJS, appStyle.ps10]}>
                                {renderConnectionButton()}
                            </View>


                            {/*<View style={[appStyle.dFlexJS, appStyle.ps10]}>*/}
                            {/*    <TouchableOpacity style={styles.connectBtn}>*/}
                            {/*        <Text style={styles.connectBtnText}>Connect</Text>*/}
                            {/*    </TouchableOpacity>*/}
                            {/*</View>*/}

                        </View>
                    </View>
                    {/*<Text style={[appStyle.paraText, appStyle.pt10]}>*/}
                    {/*    Lorem Ipsum is simply dummy text of the printing*/}
                    {/*    and typesetting industry.Lorem Ipsum is simply dummy text of the printing and typesetting.*/}
                    {/*</Text>*/}
                </View>

                {/*Connection Section*/}

                {userConnections?.length > 0 && (

                    <View style={[appStyle.px20, appStyle.ps10]}>
                        <View style={[appStyle.dFlexJB]}>
                            <View style={[{justifyContent: 'flex-start'}]}>
                                <Text style={[appStyle.pageHeading1, appStyle.mb10]}>Connections</Text>

                                <TouchableOpacity
                                    onPress={() => NavigationService.navigate('ConnectionTypes', {
                                        userID: userId,
                                        userInfo,
                                        title: 'Connections'
                                    })}

                                    disabled={shouldRestrictView}
                                >
                                    <View style={[appStyle.suggestedForumMembers, {marginBottom: 0}]}>
                                        {userConnections.slice(0, 3).map((userConnection, index) => (
                                            <Image
                                                key={userConnection.id}
                                                style={appStyle[`suggestedMoreMembers${index}`]}
                                                source={{uri: `${SITE_URL}${userConnection.profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                        ))}

                                        <View style={[appStyle.dFlexJS, {
                                            marginLeft: userConnections.length === 1 ? 50 : (userConnections.length === 2 ? 65 : 85),
                                            marginTop: 10
                                        }]}>
                                            {userConnections.slice(0, 2).map((userConnection, index) => {
                                                const firstName = userConnection.name.split(' ')[0];
                                                const separator = (index === 1 || (index === userConnections.slice(0, 2).length - 1 && userConnections.length <= 2)) ? ' ' : ',';
                                                return (
                                                    <Text key={index} style={[appStyle.paraText, {marginLeft: 5}]}>
                                                        {firstName}{separator}
                                                    </Text>
                                                );
                                            })}

                                            {userConnections.length > 2 && (
                                                <Text style={appStyle.paraText}>
                                                    & {userConnections.length - 2} others
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <View>
                                    <TouchableOpacity
                                        onPress={() => NavigationService.navigate('ConnectionTypes', {
                                            userID: userId,
                                            userInfo,
                                            title: 'Connections'
                                        })}
                                        disabled={shouldRestrictView}
                                    >
                                        <Image
                                            style={[appStyle.mb10, {width: 13, height: 22}]}
                                            source={require('../../assets/images/arrow-right.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                )}

                <View style={[
                    appStyle.px20, appStyle.ps20

                ]}>
                    <View style={{flexDirection: 'row'}}>
                        <TouchableOpacity
                            onPress={() => handleTabPress('posts')}
                            style={tabStyles('posts')}
                        >
                            <View>

                                <Text style={textStyles('posts')}>Posts</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleTabPress('forums')}
                            style={tabStyles('forums')}
                        >
                            <View>
                                <Text style={textStyles('forums')}>Forums</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleTabPress('events')}
                            style={tabStyles('events')}
                        >
                            <View>

                                <Text style={textStyles('events')}>Events</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{paddingBottom: 25}}>

                    {filterActiveTab === 'posts' && (
                        <>
                            {posts?.length > 0 ? (
                                <View style={[appStyle.px20, appStyle.ps10]}>
                                    <SuggestedFeeds
                                        openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                        itemRef={itemRef}
                                        posts={shouldRestrictView ? [posts[0]] : posts}
                                        userInfo={userInfo}
                                        userId={userId}
                                        setIsDeleted={setIsDeleted}
                                        shouldRestrictView={shouldRestrictView}
                                    />
                                    {hasMorePosts && !shouldRestrictView && (
                                        <View style={{paddingBottom: 60}}>
                                            <Button title="Load More Posts" onPress={loadMorePosts}/>
                                        </View>
                                    )}
                                </View>
                            ) : (
                                <View>
                                    <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                        <Image
                                            style={{width: 100, height: 100, marginBottom: 20}}
                                            source={require('../../assets/images/no-data.png')}
                                            resizeMode="cover"
                                        />
                                        <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Post
                                            Uploaded Yet!</Text>
                                    </View>
                                </View>
                            )}
                        </>
                    )}

                    {filterActiveTab === 'forums' && (
                        forums?.length > 0 ? (
                            <View style={[appStyle.px20]}>
                                <SuggestedForums
                                    forums={shouldRestrictView ? [forums[0]] : forums}
                                    userInfo={userInfo}
                                    userId={userId}
                                    setIsDeleted={setIsDeleted}
                                    shouldRestrictView={shouldRestrictView}

                                />
                                {hasMoreForums && !shouldRestrictView && (
                                    <View style={{paddingBottom: 60}}>
                                        <Button title="Load More Forums" onPress={loadMoreForums}/>
                                    </View>
                                )}
                            </View>
                        ) : (
                            <View>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Forum Uploaded
                                        Yet!</Text>
                                </View>
                            </View>
                        )
                    )}

                    {filterActiveTab === 'events' && (
                        events?.length > 0 ? (
                            <View style={[appStyle.px20]}>
                                <SuggestedEvents
                                    events={shouldRestrictView ? [events[0]] : events}
                                    userInfo={userInfo}
                                    userId={userId}
                                    setIsDeleted={setIsDeleted}
                                    shouldRestrictView={shouldRestrictView}
                                />
                                {hasMoreEvents && !shouldRestrictView && (
                                    <View style={{paddingBottom: 60}}>
                                        <Button title="Load More Events" onPress={loadMoreEvents}/>
                                    </View>
                                )}
                            </View>
                        ) : (
                            <View>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Event Uploaded
                                        Yet!</Text>
                                </View>
                            </View>
                        )
                    )}
                </View>

            </ScrollView>
            {
                (posts?.length > 0 || forums?.length > 0 || events?.length > 0) && (
                    <>
                        {(checkIsConnection.length === 0 || checkIsConnection[0]?.request_status === 0) ? (
                            <BlurView
                                style={styles.blurContainer}
                                blurType="light" // Options: 'light', 'dark', 'extraLight'
                                blurAmount={10} // Adjust the amount of blur
                                reducedTransparencyFallbackColor="transparent" // Fallback color for iOS
                            >
                                <View style={styles.content}>
                                    <Image
                                        style={[styles.icon, {width: 50, height: 50}]}
                                        source={require('../../assets/icons/lock-icon.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={styles.title}>Unlock All Posts by Connecting First</Text>
                                    <Text style={styles.subtitle}>
                                        Your gateway to our community—connect first and immerse yourself in a world of
                                        posts!
                                    </Text>
                                </View>
                            </BlurView>
                        ) : null}
                    </>
                )
            }


        </View>
    );
}

const HEADER_HEIGHT = 50;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 0,
        backgroundColor: '#f8f8f8',
    },
    blurContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingVertical: 10,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        backgroundColor: 'rgba(255, 255, 255, 0)', // Optional: semi-transparent background for better readability
        borderRadius: 10,
        padding: 15,
        alignItems: 'center',
    },

    icon: {
        marginBottom: 10,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 5,
        color: '#00000080',
    },

    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    stickyTabs: {
        position: 'sticky',
        top: HEADER_HEIGHT,
        left: 0,
        right: 0,
        zIndex: 999,
        backgroundColor: "#ffffff",
        paddingHorizontal: 20,
    },
    streetText: {
        fontSize: 13,
        color: '#898989',
        fontWeight: '400',
    },
    borderLeft: {
        paddingRight: 7,
        borderLeftWidth: 2,
        borderLeftColor: '#6EB1FF'
    },
    connectBtn: {
        paddingHorizontal: 30,
        paddingVertical: 13,
        backgroundColor: '#6EB1FF',
        borderRadius: 30
    },
    declinetBtn: {
        paddingHorizontal: 30,
        paddingVertical: 13,
        backgroundColor: '#ffffff',
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#6EB1FF'
    },
    connectBtnText: {
        fontSize: 17,
        color: '#fff',
        fontWeight: '400',
    }, declineBtnText: {
        fontSize: 17,
        color: '#6EB1FF',
        fontWeight: '400',
    },


});
export default ConnectionProfile;
