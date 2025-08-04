import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {
    ScrollView,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity,
    Text,
    View,
    Button,
    ActivityIndicator
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {useFocusEffect} from '@react-navigation/native';
import HomeLayout from "../../screens/layout/homeLayout/Index";
import SuggestedConnections from "./partials/SuggestedConnections";
import SuggestedForums from "./partials/SuggestedForums";
import SuggestedThreads from "./partials/SuggestedThreads";
import SuggestedEvents from "./partials/SuggestedEvents";
import FilterByLocationModal from "../../components/FilterByLocationModal";
import CreatePostForumEventModal from "../../components/CreatePostForumEventModal";
import ErrorModal from "../../components/modals/ErrorModal";
import {fetchForums, getPostsAndForumsForHome} from "../forum/services/forumServices";
import {fetchEvents} from "../event/services/eventServices";
import {getUserSuggestedConnectionsForHome} from "../connections/services/GetSuggestedConnection";
import {AuthContext} from "../../context/AuthContext";
import SmallLoader from "../../components/loader/SmallLoader";
import NavigationService from "../../navigation/NavigationService";
import SliceAllTypePosts from "./partials/SliceAllTypePosts";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const HomeIndex = ({navigation}) => {
    const [isFilterModal, setIsFilterModal] = useState(false);
    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterBy, setFilterBy] = useState("both");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [posts, setPosts] = useState([]);
    const [events, setEvents] = useState([]);
    const [forums, setForums] = useState([]);
    const [threadsForums, setThreadsForums] = useState([]);
    const [suggestedConnections, setSuggestedConnections] = useState([]);
    const {userInfo} = useContext(AuthContext);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [postsPerPage] = useState(7);
    const [isMorePosts, setIsMorePosts] = useState(true);


    const [isLoading, setIsLoading] = useState(false);
    const handleSearch = async (text) => {
        setIsLoading(true);
        setSearchTerm(text);
        await delay(200);
        setIsLoading(false);
    };

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm.toLowerCase()); // Make it case-insensitive
        }, 200);

        return () => {
            clearTimeout(delaySearch);
        };
    }, [searchTerm]);

    useFocusEffect(
        useCallback(() => {
            setCurrentPage(1);
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    await getUserSuggestedConnectionsForHome(userInfo, setSuggestedConnections, filterBy, 1);
                    await delay(300);
                    await fetchForums(userInfo, setForums, openErrorModal, '', filterBy, 1);
                    await delay(300);
                    await getPostsAndForumsForHome(userInfo, setPosts, setThreadsForums, openErrorModal, '', filterBy, 1, postsPerPage);
                    await fetchEvents(userInfo, setEvents, openErrorModal, '', filterBy);
                } catch (error) {
                    setIsLoading(false);
                    openErrorModal('Something went wrong. Please try again.');
                } finally {
                    setIsLoading(false);
                }
            };

            fetchData();
        }, [userInfo, filterBy])
    );


    const handleLoadMore = async () => {
        setTimeout(() => {
            setIsMorePosts(true);
        }, 1000);

        const nextPage = currentPage + 1;
        try {
            const newPosts = await getPostsAndForumsForHome(
                userInfo,
                setPosts,
                setThreadsForums,
                openErrorModal,
                searchTerm,
                filterBy,
                nextPage,
                postsPerPage,
                posts,
                threadsForums
            );

            setTimeout(() => {
                setIsMorePosts(false);
            }, 500);

        } catch (error) {
            setTimeout(() => {
                setIsMorePosts(false);
            }, 500);
            console.log('Failed to load more posts. Please try again.');
        } finally {
            setIsMorePosts(false);
            setCurrentPage(nextPage);
        }
    };

    const handleScroll = ({nativeEvent}) => {
        const {layoutMeasurement, contentOffset, contentSize} = nativeEvent;

        const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;

        if (isCloseToBottom) {
            handleLoadMore();
        }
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

    const closePostForumEventModal = () => {
        setIsPostForumEventModal(false);
    }

    const openFilterModal = () => {
        setIsFilterModal(true);
    }
    const closeFilterModal = () => {
        setIsFilterModal(false);
    }

    const normalizeText = (text) => text ? text.toString().toLowerCase().trim() : '';

    const createFuzzySearchRegex = (searchTerm) => {
        const words = searchTerm.trim().toLowerCase().split(/\s+/).map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const regexPattern = words.map(word => `(?=.*${word})`).join('');
        return new RegExp(regexPattern, 'i');
    };

    const filterBySearch = (item, keys, searchTerm) => {
        const searchRegex = createFuzzySearchRegex(searchTerm);
        return keys.some(key => {
            const value = item[key];
            return value && searchRegex.test(normalizeText(value));
        });
    };

    const filterSuggestedConnections = (connections, searchTerm) => {
        const normalizedSearchTerm = normalizeText(searchTerm).split(" "); // Split search term into words

        // Filter connections by checking if any word from search term matches any part of name or user_name
        return connections.filter(connection => {
            const name = normalizeText(connection.name);
            const userName = normalizeText(connection.user_name);

            // Check if all words in search term are found in either name or user_name
            return normalizedSearchTerm.every(term =>
                name.includes(term) || (userName && userName.includes(term))
            );
        });
    };


    const filteredEvents = events.filter(event => filterBySearch(event, ['title', 'description', 'address'], debouncedSearchTerm));
    const filteredForums = forums.filter(forum => filterBySearch(forum, ['title'], debouncedSearchTerm));
    // const filteredConnections = suggestedConnections.filter(user => filterSuggestedConnections(user, ['name', 'user_name', 'source'], debouncedSearchTerm));

    const filteredConnections = filterSuggestedConnections(suggestedConnections, debouncedSearchTerm);


    // console.log("Filtered Connections:", filteredConnections);

    const filteredPosts = posts.filter(post => filterBySearch(post, ['description', 'address'], debouncedSearchTerm));
    const filteredThreads = threadsForums.filter(thread => filterBySearch(thread, ['title', 'description'], debouncedSearchTerm));

    const combinedSortedData = [
        ...filteredPosts.map(post => ({...post, type: 'slicePost', sortDate: new Date(post.created_at)})),
        ...filteredThreads.map(thread => ({...thread, type: 'thread', sortDate: new Date(thread.updated_at)}))
    ].sort((a, b) => {
        const dateA = a.sortDate;
        const dateB = b.sortDate;

        if (isNaN(dateA)) return 1;
        if (isNaN(dateB)) return -1;

        return dateB - dateA;
    });

    const firstTenCombinedData = combinedSortedData.slice(0, 7);
    const remainingCombinedData = combinedSortedData.slice(7);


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
            <HomeLayout navigation={navigation}>
                <ScrollView
                    style={[{flex: 1, paddingBottom: 0}]}
                    onScroll={handleScroll} // Listening to the scroll event
                    scrollEventThrottle={400}
                >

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
                                    <TouchableOpacity onPress={openFilterModal}>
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

                    {filteredConnections && filteredConnections.length > 0 && (
                        <>
                            <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                <View style={[appStyle.dFlexJS]}>
                                    <Text style={[appStyle.homeHeading1, {color: '#345694'}]}>Suggested Connections</Text>
                                </View>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    style={[appStyle.dFlexJE]}
                                    onPress={() => NavigationService.navigate('Connections', {userID: userInfo.user.id})}
                                >
                                    <Text style={[appStyle.viewAll]}>View All</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={{paddingLeft: 20}}>
                                <SuggestedConnections suggestedConnections={filteredConnections} userInfo={userInfo}/>
                            </View>
                        </>
                    )}


                    {debouncedSearchTerm && filteredForums.length === 0 && filteredPosts.length === 0 && filteredEvents.length === 0 ? (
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
                            {/*Suggested Forums*/}
                            {
                                filteredForums.length > 0 && (
                                    <>
                                        <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={[appStyle.dFlexJS]}>
                                                <Text style={[appStyle.homeHeading1, {color: '#345694'}]}>Suggested Forums</Text>
                                            </View>
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                style={[appStyle.dFlexJE]}
                                                onPress={() => navigation.navigate('ViewAllForums')}
                                            >
                                                <Text style={[appStyle.viewAll]}>View All</Text>
                                            </TouchableOpacity>
                                        </View>

                                        {/*Suggested Forums Card*/}
                                        <View style={{paddingLeft: 20}}>

                                            <SuggestedForums forums={filteredForums}/>
                                        </View>
                                    </>
                                )
                            }

                            <View style={[appStyle.px20, {marginTop: 15}]}>

                                {
                                    firstTenCombinedData.length > 0 && (
                                        <View style={[appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={[appStyle.dFlexJS]}>
                                                <Text style={[appStyle.homeHeading1, {fontSize: 24, color: '#345694'}]}>Feed</Text>
                                            </View>
                                        </View>
                                    )
                                }

                                {
                                    firstTenCombinedData.length > 0 && (
                                        firstTenCombinedData.map((item, index) => {
                                            if (item.type === 'slicePost') {
                                                return (
                                                    <SliceAllTypePosts
                                                        key={index}
                                                        // openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                        // itemRef={itemRef}
                                                        posts={[item]}  // Pass as an array
                                                        userInfo={userInfo}
                                                    />
                                                );
                                            } else if (item.type === 'thread') {
                                                return (
                                                    <SuggestedThreads
                                                        key={index}
                                                        threadForums={[item]}  // Pass as an array
                                                        userInfo={userInfo}
                                                    />
                                                );
                                            }
                                        })
                                    )
                                }

                            </View>
                            {/*Suggested Events*/}

                            {
                                filteredEvents.length > 0 && (
                                    <>
                                        <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={[appStyle.dFlexJS]}>
                                                <Text style={[appStyle.homeHeading1, {color: '#345694'}]}>Explore Events</Text>
                                            </View>
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                style={[appStyle.dFlexJE]}
                                                onPress={() => navigation.navigate('ViewAllEvents')}
                                            >
                                                <Text style={[appStyle.viewAll]}>View All</Text>
                                            </TouchableOpacity>
                                        </View>

                                        <View style={{paddingLeft: 20}}>
                                            <SuggestedEvents events={filteredEvents}/>
                                        </View>
                                    </>
                                )
                            }

                            {/*All Type Posts*/}

                            <View style={[appStyle.px20, {marginTop: 20}]}>
                                {
                                    remainingCombinedData.length > 0 && (
                                        remainingCombinedData.map((item, index) => {
                                            if (item.type === 'slicePost') {
                                                return (
                                                    <SliceAllTypePosts
                                                        key={index}
                                                        // openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                        // itemRef={itemRef}
                                                        posts={[item]}  // Pass as an array
                                                        userInfo={userInfo}
                                                    />
                                                );
                                            } else if (item.type === 'thread') {
                                                return (
                                                    <SuggestedThreads
                                                        key={index}
                                                        // openReportOrBlockProfileModal={openReportOrBlockProfileModal}
                                                        // itemRef={itemRef}
                                                        threadForums={[item]}  // Pass as an array
                                                        userInfo={userInfo}
                                                    />
                                                );
                                            }
                                        })
                                    )
                                }
                            </View>


                        </>
                    )}


                    <View style={{marginBottom: 30, marginTop: 20, alignItems: 'center'}}>

                        {isMorePosts && (
                            <View style={{padding: 20, alignItems: 'center'}}>
                                <ActivityIndicator size="large" color="#6EB1FF"/>
                            </View>
                        )}


                    </View>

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
            </HomeLayout>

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


});

export default HomeIndex;
