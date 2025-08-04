import React, {useContext, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import NavigationService from './NavigationService';

import Signin from "../screens/auth/Signin";
import Signup from "../screens/auth/Signup";
import ResetPassword from "../screens/auth/ResetPassword";
import OnboardSplash from "../screens/onboard/OnboardSplash";
import RegisterAccount from "../screens/onboard/RegisterAccount";
import HomeIndex from "../screens/home/HomeIndex";
import FilterIndex from "../screens/filterHome/FilterIndex";
import SavedData from "../screens/filterHome/SavedData";
import GetStarted from "../screens/GetStarted";
import PostDescription from "../screens/post/PostDescription";
import PostLocation from "../screens/post/PostLocation";
import PostForum from "../screens/forum/PostForum";
import CreateEvent from "../screens/event/CreateEvent";
import EventDetail from "../screens/event/EventDetail";
import Members from "../screens/event/Members";
import ForumDetail from "../screens/forum/ForumDetail";
import CreateTopic from "../screens/topics/CreateTopic";
import AddComment from "../screens/topics/partials/AddComment";
import ViewThreads from "../screens/topics/partials/ViewThreads";
import Index from "../screens/chats/Index";
import ChatView from "../screens/chats/ChatView";
import Connections from "../screens/connections/Connections";
import Profile from "../screens/profile/Profile";
import ProfileSidebar from "../screens/profile/sidebar/ProfileSidebar";
import ViewAllForums from "../screens/home/components/ViewAllForums";
import ViewAllEvents from "../screens/home/components/ViewAllEvents";
import Notifications from "../screens/notifications/Notifications";
import ConnectionProfile from "../screens/connections/ConnectionProfile";
import TopicDetail from "../screens/topics/TopicDetail";
import AddThread from "../screens/topics/partials/AddThread";
import userEdit from "../screens/onboard/UserEdit";
import HelpCenter from "../pages/HelpCenter";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import ChangePassword from "../screens/auth/ChangePassword";
import EventChatView from "../screens/chats/EventChatView";
import Search from "../screens/home/Search";
import EditPostForum from "../screens/forum/EditPostForum";
import EditPost from "../screens/post/EditPost";
import EditPostLocation from "../screens/post/EditPostLocation";
import EditEvent from "../screens/event/EditEvent";
import ConnectionTypes from "../screens/connections/ConnectionTypes";
import PostDetail from "../screens/post/PostDetail";
import SinglePost from "../screens/post/SinglePost";
import BlockedUsers from "../screens/profile/BlockedUsers";
import {AuthContext} from "../context/AuthContext";
import {Linking} from "react-native";
import PostDetailScreen from "../screens/post/PostDetailScreen";
import TopicDetailScreen from "../screens/forum/topics/TopicDetailScreen";


const Stack = createStackNavigator();
const linking = {
    prefixes: ['https://origins-app.comview.io', 'originsapp://'],
    config: {
        screens: {
            ForumDetail: {
                path: 'forum-share/forum-:forumId-:slug',
                parse: {
                    forumId: Number,
                },
            },
            EventDetail: {
                path: 'event-share/event-:eventId-:slug',
                parse: {
                    eventId: Number,
                },
            },
            PostDetailScreen: {
                path: 'share/post-:postId-:slug',
                parse: {
                    postId: Number,
                },
            },
            TopicDetailScreen: {
                path: 'topic-share/topic-:topicId-:slug',
                parse: {
                    topicId: Number,
                },
            },
        },
    },
};

const Navigation = () => {
    const {userInfo, updatedUserInfo} = useContext(AuthContext);
    useEffect(() => {
        const handleDeepLink = (url) => {
            try {
                const parsedUrl = new URL(url);
                const path = parsedUrl.pathname;

                console.log('🌐 Deep link path:', path);

                if (!userInfo?.token) {
                    console.log('🔒 User not logged in yet. Skip deep link.');
                    return;
                }

                const postMatch = path.match(/^\/share\/post-([0-9]+)-/);
                if (postMatch) {
                    const postId = parseInt(postMatch[1], 10);  // Extract postId
                    console.log('🧭 Navigating to PostDetailScreen with postId:', postId);

                    // Make sure the navigation is correctly called
                    NavigationService.navigate('PostDetailScreen', {postId});
                    return;
                }

                const forumMatch = path.match(/^\/forum-share\/forum-(\d+)-/);
                if (forumMatch) {
                    const forumId = parseInt(forumMatch[1], 10);
                    console.log('🧭 Navigating to ForumDetail with forumId:', forumId);
                    NavigationService.navigate('ForumDetail', {forumId});
                    return;
                }

                const eventMatch = path.match(/^\/event-share\/event-(\d+)-/);
                if (eventMatch) {
                    const eventId = parseInt(eventMatch[1], 10);
                    console.log('🧭 Navigating to EventDetail with eventId:', eventId);
                    NavigationService.navigate('EventDetail', {eventId});
                    return;
                }

                const topicMatch = path.match(/^\/topic-share\/topic-(\d+)-/);
                if (topicMatch) {
                    const topicId = parseInt(topicMatch[1], 10);
                    console.log('🧭 Navigating to TopicDetailScreen with topicId:', topicId);
                    NavigationService.navigate('TopicDetailScreen', {topicId});
                    return;
                }

                console.log('🔍 No matching deep link route');

            } catch (err) {
                console.error('Failed to handle deep link:', err);
            }
        };

        const checkInitialURL = async () => {
            const initialUrl = await Linking.getInitialURL();
            console.log('🔥 Initial URL:', initialUrl);
            if (initialUrl) {
                handleDeepLink(initialUrl);
            }
        };

        const listener = Linking.addEventListener('url', ({url}) => {
            handleDeepLink(url);
        });

        checkInitialURL();

        return () => {
            listener.remove();
        };
    }, [userInfo]);

    return (
        <NavigationContainer
            ref={(navigatorRef) => NavigationService.setTopLevelNavigator(navigatorRef)}
            linking={linking}  // Pass the linking configuration here
        >
            <Stack.Navigator screenOptions={{headerShown: false}}
                // initialRouteName="CreateEvent"
            >
                {userInfo?.token && (updatedUserInfo?.active === "1" || userInfo?.user?.active === "1") ? (
                    <>
                        <Stack.Screen name="HomeIndex" component={HomeIndex}/>
                        <Stack.Screen name="UserEdit" component={userEdit}/>
                        <Stack.Screen name="Search" component={Search}/>
                        <Stack.Screen name="PostDescription" component={PostDescription}/>
                        <Stack.Screen name="PostLocation" component={PostLocation}/>
                        <Stack.Screen name="EditPostLocation" component={EditPostLocation}/>
                        <Stack.Screen name="PostForum" component={PostForum}/>
                        <Stack.Screen name="EditPostForum" component={EditPostForum}/>
                        <Stack.Screen name="EditPost" component={EditPost}/>
                        <Stack.Screen name="EditEvent" component={EditEvent}/>
                        <Stack.Screen name="HelpCenter" component={HelpCenter}/>
                        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy}/>

                        <Stack.Screen name="ViewAllForums" component={ViewAllForums}/>
                        <Stack.Screen name="ViewAllEvents" component={ViewAllEvents}/>
                        <Stack.Screen name="FilterIndex" component={FilterIndex}/>
                        <Stack.Screen name="SavedData" component={SavedData}/>

                        <Stack.Screen name="CreateEvent" component={CreateEvent}/>
                        <Stack.Screen name="EventDetail" component={EventDetail}/>
                        <Stack.Screen name="PostDetail" component={PostDetail}/>
                        <Stack.Screen name="PostDetailScreen" component={PostDetailScreen}/>
                        <Stack.Screen name="TopicDetailScreen" component={TopicDetailScreen}/>
                        <Stack.Screen name="SinglePost" component={SinglePost}/>
                        <Stack.Screen name="Members" component={Members}/>
                        <Stack.Screen name="ForumDetail" component={ForumDetail}/>
                        <Stack.Screen name="CreateTopic" component={CreateTopic}/>
                        <Stack.Screen name="TopicDetail" component={TopicDetail}/>
                        <Stack.Screen name="AddComment" component={AddComment}/>
                        <Stack.Screen name="AddThread" component={AddThread}/>
                        <Stack.Screen name="ViewThreads" component={ViewThreads}/>
                        <Stack.Screen name="Index" component={Index}/>
                        <Stack.Screen name="ChatView" component={ChatView}/>
                        <Stack.Screen name="EventChatView" component={EventChatView}/>
                        <Stack.Screen name="Connections" component={Connections}/>
                        <Stack.Screen name="ConnectionProfile" component={ConnectionProfile}/>
                        <Stack.Screen name="ConnectionTypes" component={ConnectionTypes}/>
                        <Stack.Screen name="BlockedUsers" component={BlockedUsers}/>
                        <Stack.Screen name="Profile" component={Profile}/>
                        <Stack.Screen name="ProfileSidebar" component={ProfileSidebar}/>
                        <Stack.Screen name="Notifications" component={Notifications}/>
                        <Stack.Screen name="ChangePassword" component={ChangePassword}/>

                    </>
                ) : (
                    <>
                        <Stack.Screen name="GetStarted" component={GetStarted}/>
                        <Stack.Screen name="Signup" component={Signup}/>
                        <Stack.Screen name="Signin" component={Signin}/>
                        <Stack.Screen name="ResetPassword" component={ResetPassword}/>
                        <Stack.Screen name="OnboardSplash" component={OnboardSplash}/>
                        <Stack.Screen name="RegisterAccount" component={RegisterAccount}/>
                    </>
                )}

            </Stack.Navigator>

        </NavigationContainer>
    );
};

export default Navigation;
