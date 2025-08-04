import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {ScrollView, StyleSheet, Image, TextInput, TouchableOpacity, Text, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {useFocusEffect} from '@react-navigation/native';
import SuggestedConnections from "./partials/SuggestedConnections";
import SuggestedForums from "./partials/SuggestedForums";
import SuggestedThreads from "./partials/SuggestedThreads";

import ReportOrBlockProfileModal from "../../components/ReportOrBlockProfileModal";
import FilterByLocationModal from "../../components/FilterByLocationModal";
import CreatePostForumEventModal from "../../components/CreatePostForumEventModal";
import ErrorModal from "../../components/modals/ErrorModal";
import {fetchPosts} from "../post/services/postServices";
import {fetchForums, fetchThreadForums} from "../forum/services/forumServices";
import {fetchEvents} from "../event/services/eventServices";

import {getUserSuggestedConnections} from "../connections/services/GetSuggestedConnection";
import {AuthContext} from "../../context/AuthContext";
import SmallLoader from "../../components/loader/SmallLoader";
import NavigationService from "../../navigation/NavigationService";
import AllTypePosts from "./partials/AllTypePosts";
import SliceAllTypePosts from "./partials/SliceAllTypePosts";
import ForumFilterData from "../filterHome/partials/ForumFilterData";
// import SuggestedEvents from "../profile/partials/SuggestedEvents";
import SuggestedEvents from "./partials/SuggestedEvents";
import AllSuggestedCoulumnEvents from "../profile/partials/AllSuggestedCoulumnEvents";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const Search = ({navigation}) => {
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isFilterModal, setIsFilterModal] = useState(false);
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);
    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterBy, setFilterBy] = useState("both");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [filterActiveTab, setFilterActiveTab] = useState('all');

    const [posts, setPosts] = useState([]);
    const [events, setEvents] = useState([]);
    const [forums, setForums] = useState([]);
    const [threadsForums, setThreadsForums] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [suggestedConnections, setSuggestedConnections] = useState([]);
    const {userInfo} = useContext(AuthContext);
    // const posts = usePostStore(state => state.posts);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    const handleSearch = (text) => {
        setSearchTerm(text);
    };

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 200);

        return () => {
            clearTimeout(delaySearch);
        };
    }, [searchTerm]);

    useFocusEffect(
        useCallback(() => {

            console.log('Fetching data with filterBy:', filterBy); // Log the current filterBy value
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    if (debouncedSearchTerm) {
                        setThreadsForums([]);
                        setSuggestedConnections([]);
                        await fetchForums(userInfo, setForums, openErrorModal, debouncedSearchTerm, filterBy);
                        await delay(300); // Delay before next call
                        await fetchPosts(userInfo, setPosts, openErrorModal, debouncedSearchTerm, filterBy);
                        await delay(300); // Delay before next call
                        await fetchEvents(userInfo, setEvents, openErrorModal, debouncedSearchTerm, filterBy);
                    } else {
                        await getUserSuggestedConnections(userInfo, setSuggestedConnections, filterBy);
                        await delay(300); // Delay before next call
                        await fetchForums(userInfo, setForums, openErrorModal, debouncedSearchTerm, filterBy);
                        await delay(300); // Delay before next call
                        await fetchThreadForums(userInfo, setThreadsForums, openErrorModal);
                        await delay(300); // Delay before next call
                        await fetchPosts(userInfo, setPosts, openErrorModal, debouncedSearchTerm, filterBy);
                        await delay(300); // Delay before next call
                        await fetchEvents(userInfo, setEvents, openErrorModal, debouncedSearchTerm, filterBy);
                    }
                } catch (error) {
                    openErrorModal('Something went wrong. Please try again.');
                } finally {
                    setIsLoading(false);
                }
            };

            fetchData();
        }, [debouncedSearchTerm, userInfo, filterBy])
    );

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


    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };


    useFocusEffect(
        React.useCallback(() => {
            closePostForumEventModal();
        }, [])
    );

    const openPostForumEventModal = () => {
        // console.log("True");
        setIsPostForumEventModal(true);
    }
    const closePostForumEventModal = () => {
        setIsPostForumEventModal(false);
    }

    const itemRef = useRef(null);

    const handleFilterTabs = () => {
        navigation.navigate('FilterIndex');
    }
    const openFilterModal = () => {
        setIsFilterModal(true);
    }
    const closeFilterModal = () => {
        setIsFilterModal(false);
    }

    const openReportOrBlockProfileModal = (event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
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


    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    return (
        <View style={[styles.container, appStyle.positionRelative]}>
            {isLoading && <SmallLoader/>}

            {/*<HomeLayout navigation={navigation}>*/}
            <View
                style={[appStyle.dFlexJB, appStyle.marginTopIosForBackBtn, {paddingHorizontal: 15, paddingBottom: 20}]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="contain"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Search</Text>
                </View>
            </View>

            {/*Search section*/}
            <View style={[appStyle.px20, appStyle.dFlexJS, {marginBottom: 10}]}>
                <View style={styles.left}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <TouchableOpacity
                                activeOpacity={1}
                                // onPress={handleFilterTabs}
                            >
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <View style={{marginLeft: 10, height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch]}
                                    placeholder="Search here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchTerm}
                                    onChangeText={handleSearch}
                                />
                            </View>
                        </View>
                        <View style={[appStyle.dFlexJE]}>
                            <TouchableOpacity activeOpacity={1} onPress={openFilterModal}>
                                <Image
                                    style={{width: 30, height: 30}}
                                    source={require('../../assets/images/Filter.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

            {/*tab section*/}
            <View style={[appStyle.ps10, {paddingLeft: 20}]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{flexDirection: 'row'}}>
                        <TouchableOpacity
                            onPress={() => handleTabPress('all')}
                            style={tabStyles('all')}
                        >
                            <View>

                                <Text style={textStyles('all')}>All</Text>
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
                            onPress={() => handleTabPress('feed')}
                            style={tabStyles('feed')}
                        >
                            <View>

                                <Text style={textStyles('feed')}>Feed</Text>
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

            <ScrollView style={[{flex: 1, paddingBottom: 0}]}>


                {debouncedSearchTerm && forums.length === 0 && posts.length === 0 && events.length === 0 ? (
                    <View style={[appStyle.centerView, appStyle.alignItemCenter, {
                        flex: 1,
                        justifyContent: 'center',
                        marginTop: 50
                    }]}>

                        <Image
                            style={{width: 40, height: 45, marginBottom: 10}}
                            source={require('../../assets/images/search-icon2.png')}
                            resizeMode="cover"
                        />

                        <Text style={{fontSize: 16, fontWeight: '600', color: '#00000070', textAlign: 'center'}}>
                            No Search Found </Text>
                    </View>
                ) : (
                    <>

                        {filterActiveTab === 'all' && (
                            suggestedConnections.length > 0 && (

                                <>
                                    {/*Suggested Connections*/}
                                    <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                        <View style={[appStyle.dFlexJS]}>
                                            <Text style={[appStyle.homeHeading1]}>Suggested Connections</Text>
                                        </View>
                                        <TouchableOpacity
                                            activeOpacity={1}
                                            style={[appStyle.dFlexJE]}
                                            onPress={() => NavigationService.navigate('Connections', {userID: userInfo.user.id})}
                                        >
                                            <Text style={[appStyle.viewAll]}>View All</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/*Suggested Connections Card*/
                                    }
                                    <View style={{paddingLeft: 20}}>
                                        <SuggestedConnections
                                            suggestedConnections={suggestedConnections}
                                            userInfo={userInfo}
                                        />
                                    </View>
                                </>
                            )
                        )}


                        {/*Suggested Forums*/}

                        {(filterActiveTab === 'all') && (
                            forums.length > 0 && (
                                <>

                                    <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                        <View style={[appStyle.dFlexJS]}>
                                            <Text style={[appStyle.homeHeading1]}>Suggested Forums</Text>
                                        </View>
                                        <TouchableOpacity
                                            activeOpacity={1}
                                            style={[appStyle.dFlexJE]}
                                            onPress={() => handleTabPress('forums')}
                                        >
                                            <Text style={[appStyle.viewAll]}>View All</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/*Suggested Forums Card*/}
                                    <View style={{paddingLeft: 20}}>

                                        <SuggestedForums forums={forums}/>
                                    </View>
                                </>
                            )
                        )}

                        {(filterActiveTab === 'forums') && (
                            forums.length > 0 && (
                                <>
                                    {/*Suggested Forums Card*/}
                                    <View>
                                        <ForumFilterData forums={forums}/>
                                    </View>
                                </>
                            )
                        )}

                        {(filterActiveTab === 'all' || filterActiveTab === 'feed') && (

                            posts.length > 0 && (
                                <>
                                    {/*Feeds*/}
                                    {
                                        (filterActiveTab === 'all') && (
                                            <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                                <View style={[appStyle.dFlexJS]}>
                                                    <Text style={[appStyle.homeHeading1]}>Feed</Text>
                                                </View>
                                                <TouchableOpacity
                                                    activeOpacity={1}
                                                    style={[appStyle.dFlexJE]}
                                                    onPress={() => handleTabPress('feed')}
                                                >
                                                    <Text style={[appStyle.viewAll]}>View All</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )
                                    }

                                    {/*Suggested Feed Card*/}
                                    <View style={appStyle.px20}>
                                        <SliceAllTypePosts openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                           itemRef={itemRef}
                                                           posts={posts}
                                                           userInfo={userInfo}
                                        />
                                    </View>
                                </>
                            )
                        )}


                        {filterActiveTab === 'all' && (

                            threadsForums.length > 0 && (

                                <View style={appStyle.px20}>
                                    <SuggestedThreads openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                      itemRef={itemRef}
                                                      threadForums={threadsForums}
                                                      userInfo={userInfo}
                                    />
                                </View>

                            )
                        )}


                        {(filterActiveTab === 'all') && (

                            events.length > 0 && (
                                <>
                                    <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                        <View style={[appStyle.dFlexJS]}>
                                            <Text style={[appStyle.homeHeading1]}>Explore Events</Text>
                                        </View>
                                        <TouchableOpacity
                                            activeOpacity={1}
                                            style={[appStyle.dFlexJE]}
                                            onPress={() => handleTabPress('events')}
                                        >
                                            <Text style={[appStyle.viewAll]}>View All</Text>
                                        </TouchableOpacity>
                                    </View>

                                    <View style={{paddingLeft: 20}}>
                                        <SuggestedEvents events={events}/>
                                    </View>
                                </>
                            )
                        )}

                        {(filterActiveTab === 'events') && (

                            events.length > 0 && (
                                <>
                                    <View style={{paddingLeft: 20}}>
                                        <AllSuggestedCoulumnEvents
                                            events={events}
                                            userInfo={userInfo}
                                        />
                                    </View>
                                </>
                            )
                        )}


                        {(filterActiveTab === 'all' || filterActiveTab === 'feed') && (

                            posts.length > 0 && (
                                <>
                                    {/*All Type Posts*/}
                                    <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                        {/*<View style={[appStyle.dFlexJS]}>*/}
                                        {/*    <Text style={[appStyle.homeHeading1]}>Feed</Text>*/}
                                        {/*</View>*/}
                                    </View>

                                    {/*Suggested Feed Card*/}
                                    <View style={appStyle.px20}>
                                        <AllTypePosts openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                      itemRef={itemRef}
                                                      posts={posts}
                                                      userInfo={userInfo}
                                        />
                                    </View>
                                </>
                            )
                        )}

                    </>
                )}


                <ReportOrBlockProfileModal
                    isVisible={isReportOrBlockProfileModal}
                    closeModal={closeReportOrBlockProfileModal}
                    selectedModalPosition={selectedModalPosition}
                />

                <FilterByLocationModal
                    isVisible={isFilterModal}
                    closeModal={closeFilterModal}
                    setFilterBy={setFilterBy}/>

                <CreatePostForumEventModal
                    navigation={navigation}
                    isVisible={isPostForumEventModal}
                    closeModal={closePostForumEventModal}
                />

            </ScrollView>

            {/*<TouchableOpacity*/}
            {/*    style={appStyle.bottomBtn}*/}
            {/*    onPress={openPostForumEventModal}*/}
            {/*>*/}
            {/*    <Image*/}
            {/*        source={require('../../assets/images/post-icon.png')}*/}
            {/*        style={appStyle.imgPlus}*/}
            {/*        resizeMode="cover"*/}
            {/*    />*/}
            {/*</TouchableOpacity>*/}
            {/*</HomeLayout>*/}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f8f8f8',
        flex: 1,
        paddingBottom: 87
    },
    header: {},
    body: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profile: {
        width: 35,
        height: 35

    },
    icon: {
        width: 20,
        height: 20

    },
    left: {
        flex: 1, // Takes 80% of the space
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical: 4,
        paddingHorizontal: 12
    },
    right: {
        flex: 2,
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },


});

export default Search;