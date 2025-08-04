import React, {useCallback, useContext, useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Image, TextInput, TouchableOpacity, Text, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import SuggestedForums from "../home/partials/SuggestedForums";
import SuggestedFoodLocation from "../home/partials/SuggestedFoodLocation";
import SuggestedEvents from "../home/partials/SuggestedEvents";
import ForumFilterData from "./partials/ForumFilterData";
import Footer from "../layout/homeLayout/Footer";
import CreatePostForumEventModal from "../../components/CreatePostForumEventModal";
import {useFocusEffect} from "@react-navigation/native";
import {BASE_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";

import AllSuggestedCoulumnEvents from "../profile/partials/AllSuggestedCoulumnEvents";
import SmallLoader from "../../components/loader/SmallLoader";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const SavedData = ({navigation}) => {
    const [searchInput, setSearchInput] = useState('ForYou');
    const [filterActiveTab, setFilterActiveTab] = useState('all');
    const {userInfo} = useContext(AuthContext);
    const [isLoading, setIsLoading] = useState(false);
    const [posts, setPosts] = useState([]);
    const [events, setEvents] = useState([]);
    const [forums, setForums] = useState([]);

    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const openPostForumEventModal = () => {
        console.log("True");
        setIsPostForumEventModal(true);
    }
    const closePostForumEventModal = () => {
        setIsPostForumEventModal(false);
    }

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

    useFocusEffect(
        useCallback(() => {
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    await delay(100);
                    await getSavedForums();

                    await delay(500);
                    await getSavedPosts();

                    await delay(500);
                    await getSavedEvents();
                } catch (error) {
                    console.error('Error fetching data:', error);
                } finally {
                    setIsLoading(false);
                }
            };

            fetchData();
        }, [userInfo])
    );


    const getSavedForums = async () => {
        try {
            const response = await fetch(BASE_URL + `/savedItems/getSavedForums`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setForums(result.data.forums);
                }
            }
        } catch (error) {
            setForums([]);
            console.log('Something went wrong, please try again.');
        }
    };

    const getSavedEvents = async () => {
        try {
            const response = await fetch(BASE_URL + `/savedItems/getSavedEvents`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setEvents(result.data.events);
                }
            }
        } catch (error) {
            setEvents([]);
            console.log('Something went wrong, please try again.');
        }
    };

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
                if (result && result.data) {
                    setPosts(result.data.posts);
                }
            }
        } catch (error) {
            setPosts([]);
            console.log('Something went wrong, please try again.');
        }
    };


    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}

            <View style={[appStyle.dFlexJS, appStyle.ps20, {
                paddingLeft: 20,
                backgroundColor: '#ffffff',
                paddingTop: 50,
                paddingBottom: 25,
                marginBottom: 0
            }]}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('HomeIndex')}
                >
                    <Image
                        source={require('../../assets/images/back.png')}
                        resizeMode="cover"
                        style={styles.back}
                    />
                </TouchableOpacity>
                <Text style={styles.searchText}>Saved</Text>
            </View>


            {/*tab section*/}

            <ScrollView style={[{flex: 1, paddingTop: 10}]}>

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


                {filterActiveTab === 'all' && !isLoading && (
                    <>
                        {(forums?.length ?? 0) === 0 &&
                        (posts?.length ?? 0) === 0 &&
                        (events?.length ?? 0) === 0 ? (
                            <View
                                style={[
                                    appStyle.dFlex,
                                    appStyle.alignItemCenter,
                                    {
                                        width: '100%',
                                        justifyContent: 'center',
                                    },
                                ]}
                            >
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20, marginTop: 15}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: '600', color: '#00000070'}}>
                                        No saved data found
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            <>
                                {/*Suggested Forums*/}

                                {forums?.length > 0 && (
                                    <>
                                        <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={appStyle.dFlexJS}>
                                                <Text style={[appStyle.homeHeading1]}>Forums</Text>
                                            </View>
                                            {/*<View style={appStyle.dFlexJE}>*/}
                                            {/*    <Text style={appStyle.viewAll}>View All</Text>*/}
                                            {/*</View>*/}
                                        </View>

                                        {/*Suggested Forums Card*/}
                                        <View style={{paddingLeft: 20}}>
                                            <SuggestedForums forums={forums}/>
                                        </View>
                                    </>
                                )}

                                {posts?.length > 0 && (

                                    <>
                                        {/*Feeds*/}
                                        <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={appStyle.dFlexJS}>
                                                <Text style={appStyle.homeHeading1}>Feed</Text>
                                            </View>
                                        </View>

                                        {/*Suggested Forums Card*/}


                                        {/*Suggested Food Location*/}
                                        <View style={appStyle.px20}>
                                            <SuggestedFoodLocation
                                                posts={posts}
                                                userInfo={userInfo}
                                            />
                                        </View>

                                    </>

                                )}


                                {events?.length > 0 && (
                                    <>
                                        <View style={[appStyle.px20, appStyle.dFlexJB, {marginTop: 15}]}>
                                            <View style={appStyle.dFlexJS}>
                                                <Text style={appStyle.homeHeading1}>Events</Text>
                                            </View>
                                        </View>

                                        <View style={{paddingLeft: 20}}>
                                            <SuggestedEvents events={events}/>
                                        </View>
                                    </>
                                )}


                            </>
                        )}
                    </>
                )}



                {filterActiveTab === 'forums' && (
                    <>
                        {forums?.length > 0 ? (
                            <View>
                                <ForumFilterData forums={forums}/>
                            </View>
                        ) : (
                            <View style={[appStyle.dFlex, appStyle.alignItemCenter, {
                                width: '100%',
                                justifyContent: 'center'
                            }]}>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20, marginTop: 15}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No forum
                                        found</Text>
                                </View>
                            </View>
                        )}
                    </>
                )}

                {filterActiveTab === 'feed' && (
                    <>

                        {posts?.length > 0 ? (
                            <>

                                {/*Suggested Food Location*/}
                                <View style={appStyle.px20}>
                                    <SuggestedFoodLocation
                                        posts={posts}
                                        userInfo={userInfo}
                                    />
                                </View>

                            </>
                        ) : (
                            <View style={[appStyle.dFlex, appStyle.alignItemCenter, {
                                width: '100%',
                                justifyContent: 'center'
                            }]}>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20, marginTop: 15}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No post
                                        found</Text>
                                </View>
                            </View>
                        )}

                    </>)}

                {filterActiveTab === 'events' && (
                    <>
                        {events?.length > 0 ? (
                            <View style={{paddingLeft: 20}}>
                                <AllSuggestedCoulumnEvents events={events} userInfo={userInfo}/>
                            </View>
                        ) : (
                            <View style={[appStyle.dFlex, appStyle.alignItemCenter, {
                                width: '100%',
                                justifyContent: 'center'
                            }]}>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Image
                                        style={{width: 100, height: 100, marginBottom: 20, marginTop: 15}}
                                        source={require('../../assets/images/no-data.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No event
                                        found</Text>
                                </View>
                            </View>
                        )}
                    </>
                )}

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

            <Footer navigation={navigation}/>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f8f8f8',
        flex: 1,
        // paddingTop: 30,
        paddingBottom: 87,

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
        marginRight: 12,
    },
    searchText: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '800',
    },

});

export default SavedData;
