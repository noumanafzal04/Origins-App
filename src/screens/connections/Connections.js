import React, {useCallback, useContext, useEffect, useState} from "react";
import {Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import FilterByLocationModal from "../../components/FilterByLocationModal";
import Footer from "../layout/homeLayout/Footer";
import SelectMessageBlockUnfriendModal from "../../components/SelectMessageBlockUnfriendModal";
import CreatePostForumEventModal from "../../components/CreatePostForumEventModal";
import {BASE_URL, SITE_URL} from "../../config";
import {useFocusEffect} from "@react-navigation/native";
import navigationService from "../../navigation/NavigationService";
import {CheckIsUserConnections} from "./services/CheckIsUserConnections";
import {handleSendConnectionRequest} from "./services/SendRequestConnection";
import {handleAcceptRequest} from "./services/AcceptRequest";
import {handleDeclineRequest} from "./services/DeclineRequest";
import {AuthContext} from "../../context/AuthContext";
import SmallLoader from "../../components/loader/SmallLoader";


const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const Connections = ({navigation, route}) => {

    const {userInfo} = useContext(AuthContext);

    const {userID} = route.params;

    const [activeTab, setActiveTab] = useState('Your Friends');
    const [isFilterModal, setIsFilterModal] = useState(false);
    const [isMessageBlockProfileModal, setIsMessageBlockProfileModal] = useState(false);
    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const [userConnections, setUserConnections] = useState([]);
    const [requestSend, setRequestSend] = useState(false);
    const [checkIsUserConnections, setCheckIsUserConnections] = useState([]);
    const [acceptRequest, setAcceptRequest] = useState(false);
    const [declineRequest, setDeclineRequest] = useState(false);
    const [unfriend, setUnFriend] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [filterBy, setFilterBy] = useState("both");
    const [selectedUser, setSelectedUser] = useState(null);
    const [suggestedConnections, setSuggestedConnections] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const suggestedUsers = suggestedConnections.filter(user => user.id !== userInfo.user.id);

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };


    const getUserFriendsConnections = async () => {
        try {
            setIsLoading(true); // Set loading state to true
            const response = await fetch(`${BASE_URL}/connection/getUserFriends/${userID}`, {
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

                    setUserConnections(result.data);
                }
            }
        } catch (error) {
            setIsLoading(false); // Set loading state to false after fetching
            openErrorModal('Something went wrong please try again.');
        } finally {
            setIsLoading(false); // Set loading state to false after fetching
        }
    };

    const getUserSuggestedConnections = async () => {
        try {
            setIsLoading(true); // Set loading state to true
            const response = await fetch(BASE_URL + `/user/getSuggestedConnections?filter=${filterBy}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            console.log("result.data")


            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    // console.log(result.data)
                    setSuggestedConnections(result.data);
                }
            }
        } catch (error) {
            setIsLoading(false); // Set loading state to false after fetching
            openErrorModal('Something went wrong please try again.');
        } finally {
            setIsLoading(false); // Set loading state to false after fetching
        }
    };

    useFocusEffect(
        useCallback(() => {
            if (activeTab === 'Your Friends') {
                getUserFriendsConnections();
            } else {
                getUserSuggestedConnections();
            }
        }, [activeTab, userInfo, filterBy, unfriend, acceptRequest, declineRequest])
    );

    const handleSearch = (query) => {
        setSearchQuery(query);
        const lowerQuery = query.trim().toLowerCase();

        if (lowerQuery === '') {
            if (activeTab === 'Your Friends') {
                getUserFriendsConnections();
            } else {
                getUserSuggestedConnections();
            }
            return;
        }

        if (activeTab === 'Your Friends') {
            const filtered = userConnections.filter(userConnection => {
                const nameMatch = userConnection.name.toLowerCase().includes(lowerQuery);
                const sourceMatch = userConnection.source.toLowerCase().includes(lowerQuery);

                // Return true if either name or source matches
                return nameMatch || sourceMatch;
            });

            setUserConnections(filtered);
        } else {
            const filtered = suggestedConnections.filter(suggestedConnection => {
                const nameMatch = suggestedConnection.name.toLowerCase().includes(lowerQuery);
                const sourceMatch = suggestedConnection.source.toLowerCase().includes(lowerQuery);
                // Return true if either name or source matches
                return nameMatch || sourceMatch;
            });

            setSuggestedConnections(filtered);
        }
    };


    const refreshConnections = () => {
        CheckIsUserConnections(userInfo, setCheckIsUserConnections, openErrorModal);
    };

    useFocusEffect(
        useCallback(() => {
            refreshConnections();
        }, [requestSend, acceptRequest, declineRequest, unfriend])
    );

    const handleSendRequest = (receiverId) => {
        handleSendConnectionRequest(receiverId, userInfo, setRequestSend)
            .then(() => {
                setRequestSend(true);
                setTimeout(() => setRequestSend(false), 1000); // Delay resetting state to ensure re-render
                refreshConnections();
            })
            .catch((error) => {
                openErrorModal(error.message);
            });
    };

    const handleAcceptRequestFunc = (user_id) => {
        handleAcceptRequest(user_id, userInfo, setAcceptRequest)
            .then(() => {
                setAcceptRequest(true);
                setTimeout(() => setAcceptRequest(false), 1000); // Delay resetting state to ensure re-render
                refreshConnections();
            })
            .catch((error) => {
                openErrorModal(error.message);
            });
    };

    const handleDeclineRequestFun = (user_id) => {
        handleDeclineRequest(user_id, userInfo, setDeclineRequest)
            .then(() => {
                setDeclineRequest(true);
                setTimeout(() => setDeclineRequest(false), 1000); // Delay resetting state to ensure re-render
                refreshConnections();
            })
            .catch((error) => {
                openErrorModal(error.message);
            });
    };

    const renderConnectionButton = (user) => {
        const connection = checkIsUserConnections.find(c => (c.receiver_id === user.id && c.sender_id === userInfo.user.id) || (c.sender_id === user.id && c.receiver_id === userInfo.user.id));

        if (connection) {
            const {sender_id, receiver_id, request_status} = connection;

            if (sender_id === userInfo.user.id && receiver_id === user.id && request_status === 0) {
                return (
                    <TouchableOpacity
                        onPress={() => handleSendRequest(user.id)}
                        style={styles.connectionBtn}
                    >
                        <View>
                            <Text style={{color: '#ffffff', fontSize: 13, marginLeft: 0}}>Requested</Text>
                        </View>
                    </TouchableOpacity>
                );
            } else if (sender_id === user.id && receiver_id === userInfo.user.id && request_status === 0) {
                return (
                    <View style={[appStyle.dFlexJB]}>
                        <TouchableOpacity
                            onPress={() => handleAcceptRequestFunc(user.id)}
                            style={[styles.connectionBtn, {marginRight: 4}]}
                        >
                            <View>
                                <Text style={{color: '#ffffff', fontSize: 10, marginLeft: 0}}>Accept</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleDeclineRequestFun(user.id)}
                        >
                            <View style={appStyle.getConnected3}>
                                <Text style={{color: '#6EB1FF', fontSize: 10, marginLeft: 0}}>Decline</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                );
            } else if (request_status === 1) {
                return (
                    <TouchableOpacity style={styles.connectionBtn}
                                      onPress={() => navigationService.navigate('ChatView', {
                                          userId: user.id,
                                          userInfo
                                      })}
                    >
                        <View>
                            <Text style={{color: '#ffffff', fontSize: 13, marginLeft: 0}}>Message</Text>
                        </View>
                    </TouchableOpacity>
                );
            }
        }

        return (
            <TouchableOpacity
                onPress={() => handleSendRequest(user.id)}
                style={styles.connectionBtn}
            >
                <View>
                    <Text style={{color: '#fff', fontSize: 13}}>Connect</Text>
                </View>
            </TouchableOpacity>
        );
    };

    // const getUserFriendsConnections = async () => {
    //     try {
    //         setUserConnections([]);
    //         const response = await fetch(BASE_URL + `/connection/getUserFriends/${userID}`, {
    //             method: 'GET',
    //             headers: {
    //                 Authorization: `Bearer ${userInfo.token}`,
    //                 'Content-Type': 'application/json',
    //             }
    //         });
    //
    //         if (response.status === 200) {
    //             const result = await response.json();
    //             if (result && result.data) {
    //                 setUserConnections(result.data);
    //             }
    //         }
    //     } catch (error) {
    //         openErrorModal('Something went wrong please try again.!');
    //     }
    // };

    const openPostForumEventModal = () => {
        setIsPostForumEventModal(true);
    }
    const closePostForumEventModal = () => {
        setIsPostForumEventModal(false);
    }

    const openFilterModal = () => {
        setIsFilterModal(true);
    }
    const closeFilterModal = () => {
        setIsFilterModal(false);
    }
    const openMessageBlockProfileModal = (userId) => {
        setSelectedUser(userId);
        setIsMessageBlockProfileModal(true);
    }

    const closeMessageBlockProfileModal = () => {
        setIsMessageBlockProfileModal(false);
    }

    const handleTabPress = async (tab) => {
        setActiveTab(tab);
        if (tab === 'Your Friends') {
            setSearchQuery('');
            getUserFriendsConnections();
        } else {
            setSearchQuery('');
            getUserSuggestedConnections(userInfo, setSuggestedConnections, filterBy);
        }
    };


    const tabStyles = (tab) => {
        return {
            backgroundColor: activeTab === tab ? '#6EB1FF' : '#E9F4FF',
            width: '50%',
            paddingHorizontal: 20,
            paddingVertical: 15,
        };
    };

    const textStyles = (tab) => {
        return {
            color: activeTab === tab ? '#fff' : '#6EB1FF',
            textAlign: 'center',
            fontSize: 17,
            fontWeight: '400',
        };
    };

    return (
        <View style={[styles.container, appStyle.positionRelative]}>
            {isLoading && <SmallLoader/>}

            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, {
                backgroundColor: '#ffffff',
                paddingVertical: 25,
                marginBottom: 15
            }]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        // onPress={() => navigation.navigate('Profile')}
                        onPress={() => navigation.goBack()}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Connections</Text>
                </View>
            </View>

            {/*Tab Section*/}
            <View style={{paddingHorizontal: 50}}>
                <View style={styles.connectionTabs}>
                    <TouchableOpacity
                        style={[styles.tab1, tabStyles('Your Friends')]}
                        onPress={() => handleTabPress('Your Friends')}
                    >
                        <Text
                            style={textStyles('Your Friends')}
                        >
                            Your Friends
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab2, tabStyles('Find Friends')]}
                        onPress={() => handleTabPress('Find Friends')}
                    >
                        <Text
                            style={textStyles('Find Friends')}
                        >
                            Find Friends
                        </Text>
                    </TouchableOpacity>

                </View>
            </View>
            {/*Search section*/}
            <View style={[appStyle.dFlexJS, appStyle.px20, {marginVertical: 20}]}>
                <View style={appStyle.search}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10, height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch2]}
                                    placeholder={activeTab === 'Your Friends' ? 'Search your connection here...' : 'Search here...'}
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchQuery}
                                    onChangeText={handleSearch}
                                />
                            </View>


                        </View>
                        <View style={[appStyle.dFlexJE]}>
                            {activeTab === 'Find Friends' && (
                                <TouchableOpacity onPress={openFilterModal}>
                                    <Image
                                        style={{width: 30, height: 30}}
                                        source={require('../../assets/images/Filter.png')}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView style={[{flex: 1}]}>
                <View style={appStyle.px20}>
                    {
                        activeTab === 'Your Friends' ?
                            (
                                <>
                                    {userConnections?.length > 0 ? (
                                        <View>
                                            {userConnections.map((user, index) => (
                                                <View key={index} style={[appStyle.ps20, appStyle.bottomBorder]}>
                                                    <View style={[appStyle.dFlexJB]}>
                                                        <View style={[appStyle.dFlexJS, {flex: 1}]}>
                                                            <TouchableOpacity
                                                                activeOpacity={1}
                                                                onPress={() => navigationService.navigate('ConnectionProfile', {
                                                                    userId: user.id,
                                                                    // user,
                                                                    userInfo,
                                                                    isFromHome: 3
                                                                })}
                                                            >
                                                                <Image
                                                                    style={appStyle.userHW50}
                                                                    source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                                    resizeMode="cover"
                                                                />
                                                            </TouchableOpacity>
                                                            <View style={{display: 'flex', marginLeft: 10, flex: 1}}>
                                                                <View style={[appStyle.dFlex, {marginBottom: 5}]}>
                                                                    <TouchableOpacity
                                                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                                                            userId: user.id,
                                                                            // user,
                                                                            userInfo,
                                                                            isFromHome: 3
                                                                        })}
                                                                        style={[{gap: 10, flex: 1}]}
                                                                    >
                                                                        <Text style={[appStyle.h3]}>
                                                                            {user.name} <Text style={{
                                                                            color: '#8f8d8d',
                                                                            fontSize: 13,
                                                                            fontWeight: 400
                                                                        }}>({user.user_name ?? 'username'})</Text>
                                                                        </Text>
                                                                    </TouchableOpacity>
                                                                    {/*<View*/}
                                                                    {/*    style={[styles.connectionTag, {alignSelf: "center"}]}>*/}
                                                                    {/*    <Text>{user.source ?? ''}</Text>*/}
                                                                    {/*</View>*/}
                                                                </View>

                                                                {
                                                                    user.mutual_friends !== 0 && (
                                                                        <Text style={appStyle.paraText2}>
                                                                            +{user.mutual_friends} mutual Friends
                                                                            | {user.location.city}
                                                                        </Text>
                                                                    )
                                                                }

                                                                <View style={{
                                                                    flexDirection: "row",
                                                                    gap: 5,
                                                                    justifyContent: "start",
                                                                    alignItems: "center",
                                                                }}>
                                                                    <Image style={{width: 15, height: 15}}
                                                                           resizeMode="contain"
                                                                           source={require("../../assets/images/map-pin.png")}/>
                                                                    <Text style={{
                                                                        fontSize: 11,
                                                                        fontWeight: "500",
                                                                        color: "#00000080",
                                                                        marginVertical: 5
                                                                    }}>
                                                                        {user.distance ?? ''}
                                                                    </Text>

                                                                </View>

                                                                <View style={styles.connectionTag2}>
                                                                    <Text
                                                                        style={{
                                                                            fontSize: 12,
                                                                            textAlign: 'center'
                                                                        }}>{user.source ?? ''}</Text>
                                                                </View>


                                                            </View>
                                                        </View>
                                                        <View style={appStyle.dFlexJE}>
                                                            <TouchableOpacity
                                                                onPress={() => openMessageBlockProfileModal(user.id)}
                                                                style={{
                                                                    paddingVertical: 14,
                                                                    paddingLeft: 8
                                                                }}
                                                            >
                                                                <Image
                                                                    style={{
                                                                        width: 40,
                                                                        height: 10,
                                                                        // marginRight: '2%',
                                                                        // marginTop: 4,
                                                                    }}
                                                                    source={require('../../assets/images/dots-h.png')}
                                                                    resizeMode="cover"
                                                                />
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    ) : (
                                        <>
                                            <View
                                                style={[appStyle.ps20, appStyle.dFlex, appStyle.alignItemCenter,
                                                    {justifyContent: 'center', alignItems: "center"}]}>
                                                <Text style={{
                                                    fontSize: 16,
                                                    fontWeight: '600',
                                                    color: '#00000070',
                                                    textAlign: 'center'
                                                }}>
                                                    You don't have any connection!
                                                </Text>

                                                <TouchableOpacity
                                                    onPress={() => handleTabPress('Find Friends')}>
                                                    <Text style={{
                                                        color: '#6EB1FF',
                                                        fontWeight: '600',
                                                        fontSize: 16,
                                                        marginLeft: 5
                                                    }}>Click to Add </Text>
                                                </TouchableOpacity>
                                            </View>
                                        </>
                                    )}

                                </>

                            )
                            :
                            (
                                <>
                                    {suggestedUsers?.length > 0 ? (
                                        <View>
                                            <Text style={appStyle.label}>Suggested Connections</Text>
                                            <View>
                                                {suggestedUsers.map((user, index) => (
                                                    <View key={index} style={[appStyle.ps20, appStyle.bottomBorder]}>
                                                        <View style={[appStyle.dFlexJB, {flex: 1}]}>
                                                            <View style={[appStyle.dFlexJS, {flex: 1}]}>
                                                                <TouchableOpacity
                                                                    activeOpacity={1}
                                                                    onPress={() => navigationService.navigate('ConnectionProfile', {
                                                                        userId: user.id,
                                                                        // user,
                                                                        userInfo
                                                                    })}
                                                                >
                                                                    <Image
                                                                        style={appStyle.userHW50}
                                                                        source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                                        resizeMode="cover"
                                                                    />
                                                                </TouchableOpacity>
                                                                <View
                                                                    style={{display: 'flex', marginLeft: 10, flex: 1}}>
                                                                    <View style={[appStyle.dFlex, {flex: 1}]}>
                                                                        <View style={{flex: 1}}>
                                                                            <TouchableOpacity
                                                                                onPress={() => navigationService.navigate('ConnectionProfile', {
                                                                                    userId: user.id,
                                                                                    // user,
                                                                                    userInfo
                                                                                })}
                                                                                style={[{gap: 10, flex: 1}]}
                                                                            >
                                                                                <Text style={[appStyle.h3]}>
                                                                                    {user.name} <Text style={{
                                                                                    color: '#8f8d8d',
                                                                                    fontSize: 13,
                                                                                    fontWeight: 400
                                                                                }}>({user.user_name})</Text>
                                                                                </Text>
                                                                            </TouchableOpacity>

                                                                            <View style={{
                                                                                flexDirection: "row",
                                                                                gap: 5,
                                                                                justifyContent: "start",
                                                                                alignItems: "center",
                                                                            }}>
                                                                                <Image style={{width: 15, height: 15}}
                                                                                       resizeMode="contain"
                                                                                       source={require("../../assets/images/map-pin.png")}/>
                                                                                <Text style={{
                                                                                    fontSize: 11,
                                                                                    fontWeight: "500",
                                                                                    color: "#00000080",
                                                                                    marginVertical: 5

                                                                                }}>
                                                                                    {user.distance ?? ''}
                                                                                </Text>

                                                                            </View>

                                                                            <View style={styles.connectionTag2}>
                                                                                <Text
                                                                                    style={{
                                                                                        fontSize: 12,
                                                                                        textAlign: 'center'
                                                                                    }}>{user.source ?? ''}</Text>
                                                                            </View>

                                                                        </View>

                                                                    </View>
                                                                    {
                                                                        user.mutual_friends !== 0 && (
                                                                            <Text style={appStyle.paraText}>
                                                                                +{user.mutual_friends} mutual Friends
                                                                                | {user.location.city}
                                                                            </Text>
                                                                        )
                                                                    }
                                                                </View>

                                                            </View>
                                                            <View style={appStyle.dFlexJE}>

                                                                {renderConnectionButton(user)}

                                                            </View>
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>
                                        </View>
                                    ) : (
                                        <View
                                            style={[appStyle.ps20, appStyle.dFlex, appStyle.alignItemCenter,
                                                {justifyContent: 'center', alignItems: "center"}]}>
                                            <Text style={{
                                                fontSize: 16,
                                                fontWeight: '600',
                                                color: '#00000070',
                                                textAlign: 'center'
                                            }}>
                                                You have no Suggested Connection</Text>
                                        </View>
                                    )}
                                </>
                            )
                    }
                </View>


                <FilterByLocationModal
                    isVisible={isFilterModal}
                    closeModal={closeFilterModal}
                    setFilterBy={setFilterBy}
                />

                <SelectMessageBlockUnfriendModal
                    navigation={navigation}
                    isVisible={isMessageBlockProfileModal}
                    closeModal={closeMessageBlockProfileModal}
                    selectedUser={selectedUser}
                    userInfo={userInfo}
                    setUnFriend={setUnFriend}
                />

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
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 0,
        paddingBottom: 100,
        backgroundColor: '#f8f8f8',
    },
    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    connectionTabs: {
        flexDirection: 'row',
        borderWidth: 1.5,
        borderColor: '#DDD',
        borderRadius: 50,
    },
    tab1: {
        borderTopLeftRadius: 50,
        borderBottomLeftRadius: 50,

    },
    tab2: {
        borderTopRightRadius: 50,
        borderBottomRightRadius: 50,
    },
    connectionTag: {
        marginLeft: 10,
        fontSize: 12,
        marginTop: -5,
        textAlign: 'center',
        paddingHorizontal: 10,
        fontWeight: '400',
        paddingVertical: 4,
        borderWidth: 0.5,
        backgroundColor: '#F7F7F7',
        borderColor: '#1B4080',
        color: '#1B4080',
        borderRadius: 50,
        alignSelf: 'center'
    },

    connectionTag2: {
        fontSize: 14,
        marginTop: 5,
        paddingHorizontal: 10,
        fontWeight: '400',
        paddingVertical: 4,
        borderWidth: 0.5,
        backgroundColor: '#F7F7F7',
        borderColor: '#1B4080',
        color: '#1B4080',
        borderRadius: 50,
        width: 85,
    },

    connectionBtn: {
        backgroundColor: '#1B4080',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 50,
    },
});
export default Connections;
