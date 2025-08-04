import React, {useContext, useEffect, useState} from "react";
import {Image, ScrollView, StyleSheet, Text, TouchableOpacity, Dimensions, View, TextInput} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import ForumFeed from "./partials/ForumFeed";
import {BASE_URL, SITE_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import ErrorModal from "../../components/modals/ErrorModal";
import {GetEventTopics} from "./topics/services/GetEventTopics";
import navigationService from "../../navigation/NavigationService";
import {joinForum} from "./services/JoinForum";

const ForumDetail = ({navigation, route}) => {
    const {userInfo} = useContext(AuthContext);
    const {forumId} = route.params;

    console.log('🧠 ForumDetail route params:', route.params);

    const [topics, setTopics] = useState([]);
    const [forum, setForum] = useState([]);
    const [forumParticipants, setForumParticipants] = useState([]);
    const [isParticipant, setIsParticipant] = useState(false);
    const [sendJoinedRequest, setSendJoinedRequest] = useState(false);
    const [isPinned, setIsPinned] = useState(false);
    const [userData, setUserData] = useState([]);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [showFullText, setShowFullText] = useState(false);
    const maxLength = 200;

    const [searchQuery, setSearchQuery] = useState(''); // Add state to manage the search query
    const [filteredTopics, setFilteredTopics] = useState([]); // Add state to manage filtered topics

    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && forumId) {
                getForumDetail();
                userProfile();
                // getForumParticipants();
                GetEventTopics(userInfo, forumId, setTopics, openErrorModal);
            }
        }, [userInfo, forumId, isPinned])
    );

    useEffect(() => {
        setFilteredTopics(
            topics.filter(topic =>
                topic.name.toLowerCase().includes(searchQuery.toLowerCase()) // Update to use topic.name
            )
        );
    }, [searchQuery, topics]); // Update filtered topics based on search query and topics

    const toggleFullText = () => {
        setShowFullText(!showFullText);
    };

    const getForumDetail = async () => {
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
                    const forumData = result.data[0];
                    setForum(forumData);

                    // Check if the user is already a participant
                    const isUserParticipant = forumData.participants.some(
                        (participant) => participant.user_id === userInfo.user.id
                    );
                    setIsParticipant(isUserParticipant); // Update participant status
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };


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

    // const getForumParticipants = async () => {
    //     try {
    //         const response = await fetch(BASE_URL + `/forumParticipants/getForumParticipants/${forumId}`, {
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
    //                 const participants = result.data;
    //                 const currentUserIndex = participants.findIndex(participant => participant.user_id === userInfo.user.id);
    //
    //                 if (currentUserIndex !== -1) {
    //                     const currentUser = participants.splice(currentUserIndex, 1)[0];
    //                     setForumParticipants([currentUser, ...participants]);
    //
    //                     // console.log("forumParticipants")
    //                     // console.log(forumParticipants)
    //                     setIsParticipant(true);
    //                 } else {
    //                     setForumParticipants(participants);
    //                 }
    //
    //                 // console.log(forumParticipants)
    //             }
    //         }
    //     } catch (error) {
    //         openErrorModal('Something went wrong please try again.!');
    //     }
    // };

    const handleSendJoinedForumRequest = async (forumId) => {
        try {
            // Send the join request to the backend
            await joinForum(forumId, userInfo);

            // Update the forum participants in local state
            setForum(prevForum => ({
                ...prevForum,
                participants: [
                    {user_id: userInfo.user.id, user: [{profile_picture: userInfo.user.profile_picture}]},
                    ...prevForum.participants,
                ],
            }));

            // Also update the local forumParticipants array
            setForumParticipants(prevParticipants => [
                {user_id: userInfo.user.id, user: [{profile_picture: userInfo.user.profile_picture}]},
                ...prevParticipants,
            ]);

            // Set participant status to joined
            setIsParticipant(true);
        } catch (error) {
            openErrorModal(error.message);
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

    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, {backgroundColor: '#ffffff'}]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Forum</Text>
                </View>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
                <View style={styles.swiperContainer}>
                    <Image
                        source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                        style={styles.image}
                        resizeMode="cover"
                    />
                </View>

                <View style={[appStyle.px20, appStyle.ps20, {paddingBottom: 5}]}>
                    <Text style={[appStyle.pageDetailHeading2, appStyle.mb5]}>
                        {forum.title}
                    </Text>
                    <View>
                        {forum.description && (
                            <View>
                                <Text style={[appStyle.paraText, {
                                    color: '#00000080',
                                    fontWeight: '400',
                                    marginBottom: 2
                                }]}>
                                    {showFullText ? forum.description : `${forum.description.slice(0, maxLength)}`}
                                    {!showFullText && forum.description.length > maxLength && '.'}
                                    {forum.description.length > maxLength && (
                                        <Text onPress={toggleFullText} style={{color: '#6EB1FF', fontWeight: '600'}}>
                                            {showFullText ? ' Read Less' : ' Read More'}
                                        </Text>
                                    )}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={[appStyle.px20, appStyle.ps20]}>
                    <TouchableOpacity
                        onPress={() => navigationService.navigate('Members', {
                            forumParticipants,
                            forumId,
                            userInfo
                        })}
                    >
                        <View style={[appStyle.flex]}>
                            <Text style={[appStyle.label]}>Members</Text>
                            <View style={[appStyle.dFlexJS, appStyle.alignItemCenter]}>
                                <View style={[appStyle.suggestedForumParticipantsMembers, {marginBottom: 10}]}>
                                    {forum.participants && forum.participants.length > 0 ? (
                                        forum.participants.slice(0, 3).map((participant, index) => (
                                            <Image
                                                key={participant.user_id}
                                                style={appStyle[`suggestedMoreMembers${index}`]}
                                                source={{uri: `${SITE_URL}${participant.user[0]?.profile_picture || ''}`}}
                                                resizeMode="cover"
                                            />
                                        ))
                                    ) : (
                                        <Text>No members found</Text>
                                    )}
                                    <Text style={styles.userName}>
                                        {forum.participants?.length > 3 ? `+${forum.participants.length - 3} members` : ''}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={{backgroundColor: '#D5D5D5', paddingVertical: 4}}></View>

                <View style={[appStyle.px20, appStyle.ps20]}>
                    <Text style={appStyle.label}>Topics</Text>

                    <View style={[styles.centerView, {paddingVertical: 10}]}>
                        <View style={{flex: 0.2}}>
                            <View style={appStyle.forumUserView}>
                                <Image
                                    style={appStyle.forumUser}
                                    source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                    resizeMode="cover"
                                />
                            </View>
                        </View>
                        <View style={{flex: 0.8}}>
                            <TouchableOpacity activeOpacity={1} style={styles.addTopicBtn}
                                              onPress={() => navigationService.navigate('CreateTopic', {
                                                  userData,
                                                  forumId,
                                                  userInfo
                                              })}
                            >
                                <Text style={{marginLeft: 10, color: '#00000080'}}>Add your topic</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {
                        topics?.length > 0 && (
                            <View style={appStyle.ps10}>
                                <View style={[appStyle.search, appStyle.ps10]}>
                                    <View style={[appStyle.dFlexJB]}>
                                        <TouchableOpacity
                                            activeOpacity={1}
                                            style={[appStyle.dFlexJS]}
                                            // onPress={() => navigation.navigate('FilterIndex')}
                                        >
                                            <View>
                                                <Image
                                                    style={{width: 20, height: 20}}
                                                    source={require('../../assets/images/search-icon.png')}
                                                    resizeMode="cover"
                                                />
                                            </View>
                                            <View style={{marginLeft: 10, height: 35}}>
                                                <TextInput
                                                    style={[appStyle.inputSearch2, {fontSize: 14}]}
                                                    placeholder="Search topic here..."
                                                    placeholderTextColor="#888"
                                                    keyboardType="default"
                                                    autoCapitalize="none"
                                                    value={searchQuery} // Bind searchQuery state to TextInput
                                                    onChangeText={setSearchQuery} // Update searchQuery state on change
                                                />
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        )
                    }
                </View>


                {
                    filteredTopics?.length > 0 ? (
                        <ForumFeed topics={filteredTopics} userData={userData} userInfo={userInfo}
                                   setIsPinned={setIsPinned} forum={forum}/>
                    ) : (
                        <View style={[appStyle.centerView, appStyle.alignItemCenter, {
                            flex: 1,
                            justifyContent: 'center',
                            marginTop: 60,
                            marginBottom: 100
                        }]}>
                            <Image
                                style={{width: 40, height: 45, marginBottom: 10}}
                                source={require('../../assets/images/search-icon2.png')}
                                resizeMode="cover"
                            />
                            <Text style={{fontSize: 16, fontWeight: '600', color: '#00000070', textAlign: 'center'}}>
                                No Topics Found
                            </Text>
                        </View>
                    )
                }

            </ScrollView>

            <View style={[appStyle.px20, appStyle.ps20, {backgroundColor: '#ffffff', paddingHorizontal: 30}]}>

                {(userInfo.user.id !== forum.created_by) && (
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => handleSendJoinedForumRequest(forum.id)} // Pass forum.id as an argument
                        disabled={isParticipant} // Disable button if already a participant
                        style={appStyle.btnPrimary}
                    >
                        <Text style={appStyle.btnTextWhite}>{isParticipant ? 'Joined' : 'Join Forum'}</Text>
                    </TouchableOpacity>
                )}
            </View>


        </View>
    );
}

const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 0,
        backgroundColor: '#f8f8f8',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    footerLeft: {
        flex: 0.7,
        marginRight: 5,
    },
    footerRight: {
        flex: 0.3
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    swiperContainer: {
        height: height * 0.25, // 30% of screen height
    },
    wrapper: {},
    slide: {
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#9DD6EB',
    },
    image: {
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        width: width,
        height: '100%',
    },
    dots: {
        height: 12,
        width: 12,
        borderRadius: 50
    },
    activeDot: {
        height: 15,
        width: 15,
        borderRadius: 50
    },
    dateTimeView: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 20,
        flexDirection: 'row',
    },
    dateView: {
        flexDirection: 'row',
        flex: 0.4,
        // justifyContent: 'center',
        alignItems: 'center',
    },
    timeView: {
        flexDirection: 'row',
        flex: 0.6,
        alignItems: 'center',
    },
    plusIconSmall: {
        marginRight: 10,
        width: 30,
        height: 30
    },
    dateTimeText: {
        color: '#898989',
        fontSize: 16,
        fontWeight: '600',
    },
    membersView: {
        flexDirection: 'row',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#D2D2D2',
        borderBottomWidth: 1.5,
        borderBottomColor: '#D2D2D2',
    },
    userName: {
        paddingTop: 10,
        paddingLeft: 0,
        color: '#898989',
        fontSize: 18,
        fontWeight: '600',
        left: 90
    },
    imgUser: {
        width: 45,
        height: 45,
        borderRadius: 50,
    },
    addTopicBtn: {
        borderWidth: 0.5,
        borderColor: '#898989',
        backgroundColor: '#F7F7F7',
        borderRadius: 10,
        paddingVertical: 14,
    }
});
export default ForumDetail;
