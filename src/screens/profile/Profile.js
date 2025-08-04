import React, {useCallback, useContext, useEffect, useRef, useState} from "react";
import {
    Button,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';

import SuggestedForums from './partials/SuggestedForums';
import SuggestedEvents from './partials/SuggestedEvents';
import {BASE_URL, SITE_URL} from "../../config";
import {useFocusEffect} from "@react-navigation/native";
import {AuthContext} from "../../context/AuthContext";
import ErrorModal from "../../components/modals/ErrorModal";
import NavigationService from "../../navigation/NavigationService";
import SuggestedFeeds from "./partials/SuggestedFeeds";
import SmallLoader from "../../components/loader/SmallLoader";
import {getAllTypePostByUser} from "../forum/services/forumServices";

const Profile = ({navigation}) => {
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);

    const [filterActiveTab, setFilterActiveTab] = useState('posts');
    const {userInfo} = useContext(AuthContext);
    const userId = userInfo.user.id;
    const [userData, setUserData] = useState({}); // Initialize with an empty object
    const [userConnections, setUserConnections] = useState([]);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [isLoadingUserData, setIsLoadingUserData] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);
    const [isLoadingContent, setIsLoadingContent] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [refresh, setRefresh] = useState(false);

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

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    useFocusEffect(
        React.useCallback(() => {
            setRefresh(prevRefresh => !prevRefresh);
            setUserData({});
            fetchUserProfileAndConnections();
        }, [userInfo, userId])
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
        // Reset data when the userId changes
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
        fetchPosts(currentPostsPage);   // Fetch the first page of posts
        fetchForums(currentForumsPage);  // Fetch the first page of forums
        fetchEvents(currentEventsPage);  // Fetch the first page of events
    }, [userId, isDeleted]);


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


    const fetchUserProfileAndConnections = async () => {
        // setIsLoadingUserData(true);
        setErrorMessage('');

        try {
            if (!userId) throw new Error('User ID is missing.');

            const userProfileResponse = await fetch(`${BASE_URL}/user/getUserProfile/${userId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (userProfileResponse.status === 200) {
                const result = await userProfileResponse.json();
                setUserData(result.data[0]);

                const connectionsResponse = await fetch(`${BASE_URL}/connection/getUserFriends/${userId}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'application/json',
                    }
                });

                if (connectionsResponse.status === 200) {
                    const connectionsResult = await connectionsResponse.json();
                    setUserConnections(connectionsResult.data);
                } else {
                    console.log('Failed to fetch user connections');
                }

            } else if (userProfileResponse.status === 429) {
                const retryAfter = userProfileResponse.headers.get('retry-after');
                // console.log(`Rate limited. Retrying after ${retryAfter} seconds...`);

                // Retry after the specified time
                fetchUserProfileAndConnections();

                setTimeout(() => {
                    fetchUserProfileAndConnections();
                }, 10000);
            } else {
                console.log('Failed to fetch user profile');
            }

        } catch (error) {
            openErrorModal(error.message || 'Something went wrong, please try again.');
        } finally {
            setIsLoadingUserData(false);
        }
    };

    const isCloseToBottom = ({layoutMeasurement, contentOffset, contentSize}) => {
        const paddingToBottom = 20; // You can adjust this value based on your needs
        return layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    };


    const handleModalClose = () => {
        setErrorModalVisible(false);
    };

    const handleTabPress = (tab) => {
        setFilterActiveTab(tab);
    };

    const tabStyles = (tab) => ({
        backgroundColor: filterActiveTab === tab ? '#6EB1FF' : '#F7F7F7',
        borderColor: filterActiveTab === tab ? '#6EB1FF' : '#898989',
        marginRight: 10,
        paddingHorizontal: 35,
        paddingVertical: 8,
        borderWidth: 1,
        borderRadius: 30,
    });

    const textStyles = (tab) => ({
        color: filterActiveTab === tab ? '#fff' : '#898989',
        fontSize: 14,
        fontWeight: '600',
    });

    const itemRef = useRef(null);
    const openReportOrBlockProfileModal = (event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setIsReportOrBlockProfileModal(true);
    };

    // Show loading state or error modal if needed
    if (errorModalVisible) {
        return (
            <ErrorModal
                isVisible={errorModalVisible}
                message={errorMessage}
                onClose={handleModalClose}
            />
        );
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
                        activeOpacity={1}
                        onPress={() => navigation.navigate('ProfileSidebar', {userData})}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Profile</Text>
                </View>
            </View>

            <ScrollView style={{flex: 1, paddingTop: 15}}>
                {/*Profile Image Section*/}
                <View style={[appStyle.px20, appStyle.ps10]}>

                    <View style={appStyle.dFlexJB}>
                        <View style={[appStyle.flex25]}>

                            {
                                userData.profile_picture !== null ? (
                                    <Image
                                        style={[appStyle.userHW100, {marginTop: -40}]}
                                        source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={[appStyle.dFlexJS, appStyle.centerView, {
                                        backgroundColor: '#6EB1FF',
                                        width: 75,
                                        height: 75,
                                        borderRadius: 50
                                    }]}>
                                        <Text style={{fontSize: 36, color: '#ffffff', fontWeight: 400}}>
                                            {userData.name ? userData.name.charAt(0) : ''}
                                        </Text>
                                    </View>
                                )
                            }

                        </View>
                        <View style={[appStyle.flex75, appStyle.ml10]}>
                            <View>
                                <Text style={[appStyle.pageHeading1]}>{userData.name}</Text>

                                {
                                    userData?.user_name && (
                                        <Text style={[styles.streetText, {flex: 1}]}>
                                           ({userData.user_name?? ''})
                                        </Text>
                                    )
                                }

                            </View>
                            <View style={{marginVertical: 10}}>
                                {
                                    userData.origins?.length > 0 && (
                                        userData.origins && userData.origins.slice(0, 2).map((origin, index) => (
                                            <View key={index} style={[appStyle.dFlexJBNC, appStyle.ps3, {
                                                marginBottom: 2,
                                                alignItems: "center",
                                                flex: 1
                                            }]}>
                                                <View style={[appStyle.flex6, {flex: 1, paddingEnd: 10}]}>
                                                    <View style={[appStyle.dFlex, {alignItems: 'center', flex: 1}]}>
                                                        <Image
                                                            style={appStyle.userHW25}
                                                            source={require('../../assets/images/globe.png')}
                                                            resizeMode="cover"
                                                        />
                                                        {/*<Text style={[styles.streetText, appStyle.ml5, {flex: 1}]}>*/}
                                                        {/*    {origin.city.name}, {origin.state.name}, {origin.country.name}*/}
                                                        {/*</Text>*/}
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
                                                    <Text style={[styles.streetText]}><Text style={{color: '#6EB1FF'}}>| </Text>Origin</Text>
                                                </View>
                                            </View>
                                        )))
                                }

                                {userData.residence && userData.residence[0] && (
                                    <View style={[appStyle.dFlexJBNC, appStyle.ps3, {alignItems: "center", flex: 1}]}>
                                        <View style={[appStyle.flex6, {flex: 1, paddingEnd: 10}]}>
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
                                            <Text style={[styles.streetText]}><Text style={{color: '#6EB1FF'}}>| </Text>Residence</Text>
                                        </View>
                                    </View>
                                )}
                            </View>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('UserEdit', {userData})}
                            >
                                <View style={[appStyle.getConnected, appStyle.centerView, {
                                    width: '52%',
                                    paddingVertical: 12,
                                    borderRadius: 50
                                }]}>
                                    <Text style={{color: '#6EB1FF', fontSize: 16}}>Edit Profile</Text>
                                </View>
                            </TouchableOpacity>


                        </View>
                    </View>
                </View>

                {/*Connection Section*/}

                {
                    userConnections?.length > 0 && (
                        <View style={[appStyle.px20, appStyle.ps10]}>
                            <TouchableOpacity
                                onPress={() => NavigationService.navigate('Connections', {userID: userId})}
                            >
                                <View style={[appStyle.dFlexJB, {alignItems: 'flex-end', marginBottom: 10}]}>
                                    <View style={[{justifyContent: 'flex-start'}]}>
                                        <Text style={[appStyle.pageHeading1, appStyle.mb10]}>My Connections</Text>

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

                                                {userConnections.length > 0 && (
                                                    <Text style={[appStyle.paraText, {marginLeft: 10}]}>
                                                        {userConnections.length ?? '0'} Connections
                                                    </Text>
                                                )}

                                            </View>
                                        </View>
                                    </View>
                                    <View style={appStyle.dFlexJE}>
                                        <View>
                                            <TouchableOpacity
                                                onPress={() => NavigationService.navigate('Connections', {userID: userId})}
                                            >
                                                <Image
                                                    style={[appStyle.mb10, {width: 12, height: 18}]}
                                                    source={require('../../assets/images/arrow-right.png')}
                                                    resizeMode="contain"
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </View>

                    )
                }

                <View style={[appStyle.ps10, {paddingLeft: 20}]}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>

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
                    </ScrollView>
                </View>


                <View style={{paddingBottom: 25}}>
                    {filterActiveTab === 'posts' && (
                        <>
                            {posts?.length > 0 ? (
                                <View style={[appStyle.px20, appStyle.ps10]}>

                                    <SuggestedFeeds
                                        // openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                        // itemRef={itemRef}
                                        posts={posts}
                                        userInfo={userInfo}
                                        userId={userId}
                                        setIsDeleted={setIsDeleted}
                                    />

                                    {hasMorePosts && (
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
                                        <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Post Uploaded
                                            Yet!</Text>
                                    </View>
                                </View>
                            )}
                        </>
                    )}

                    {filterActiveTab === 'forums' && (
                        forums?.length > 0 ? (
                            <View style={[appStyle.px20]}>
                                <SuggestedForums
                                    forums={forums}
                                    userInfo={userInfo}
                                    userId={userId}
                                    setIsDeleted={setIsDeleted}
                                />
                                {hasMoreForums && (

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
                                    events={events}
                                    userInfo={userInfo}
                                    userId={userId}
                                    setIsDeleted={setIsDeleted}
                                />

                                {hasMoreEvents && (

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
        fontSize: 12,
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
    connectBtnText: {
        fontSize: 17,
        color: '#fff',
        fontWeight: '400',
    },
});
export default Profile;
