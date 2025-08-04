import React, {useContext, useEffect, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import NavigationService from "../../../navigation/NavigationService";
import {AuthContext} from "../../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {joinForum} from "../../forum/services/JoinForum";
import ErrorModal from "../../../components/modals/ErrorModal";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";

const ForumFilterData = ({navigation, forums}) => {

    const {userInfo} = useContext(AuthContext);
    const [sendJoinedRequest, setSendJoinedRequest] = useState(false);
    const [forumParticipants, setForumParticipants] = useState([]);
    const [isParticipant, setIsParticipant] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [localForums, setLocalForums] = useState([]);

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    useEffect(() => {
        setLocalForums(forums);
    }, [forums]);


    useFocusEffect(
        React.useCallback(() => {
            getForumParticipants();
        }, [userInfo, sendJoinedRequest])
    );

    const handleSavedForum = async (forumId) => {
        try {
            const updatedForums = localForums.map(forum => {
                if (forum.id === forumId) {
                    const newSavedStatus = !forum.saved_forum; // Toggle the saved_forum
                    return {...forum, saved_forum: newSavedStatus}; // Return updated forum object
                }
                return forum;
            });
            setLocalForums(updatedForums);
            const type = "forum";
            await savePost(type, forumId, userInfo);
        } catch (error) {
            openErrorModal(error.message);
        }
    };

    const getForumParticipants = async (forumId) => {
        try {
            const response = await fetch(BASE_URL + `/forumParticipants/getForumParticipants/${forumId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const participants = result.data;
                    const currentUserIndex = participants.findIndex(participant => participant.user_id === userInfo.user.id);

                    if (currentUserIndex !== -1) {
                        const currentUser = participants.splice(currentUserIndex, 1)[0];
                        setForumParticipants(prevState => ({...prevState, [forumId]: [currentUser, ...participants]}));
                        setIsParticipant(prevState => ({...prevState, [forumId]: true}));
                    } else {
                        setForumParticipants(prevState => ({...prevState, [forumId]: participants}));
                    }
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong, please try again.');
        }
    };

    const handleSendJoinedForumRequest = (forumId) => {
        joinForum(forumId, userInfo, () => {
            setIsParticipant(prevState => ({...prevState, [forumId]: true}));
            getForumParticipants(forumId);
        }).catch((error) => {
            openErrorModal(error.message);
        });
    };


    useEffect(() => {
        if (forums?.length > 0) {
            forums.forEach(forum => {
                getForumParticipants(forum.id);
            });
        }
    }, [forums]);


    const formatMembersCount = (count) => {
        if (count >= 1000000) {
            return (count / 1000000).toFixed(1) + 'M';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + 'k';
        }
        return count;
    };

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }


    return (
        <View style={[appStyle.suggestedForumCard, appStyle.px20]}>
            <View style={styles.forumInnerContainer}>
                {localForums?.length > 0 && localForums.map((forum, index) => (
                    <View key={index} style={[styles.forumItem]}>
                        <View>
                            <TouchableOpacity
                                onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                            >
                                <Image
                                    style={styles.suggestedForumImage}
                                    source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>

                        </View>
                        <View style={styles.suggestedForumContent}>
                            {/*<Text style={appStyle.suggestedContentHeading1}>{forum.title}</Text>*/}
                            <Text style={appStyle.suggestedContentHeading1}>
                                {forum.title.length > 16 ? `${forum.title.slice(0, 16)}...` : forum.title}

                            </Text>
                            <Text style={appStyle.suggestedContentHeading2}>
                                {formatMembersCount(forumParticipants[forum.id]?.length || 0)} members
                            </Text>

                            <View style={[appStyle.suggestedForumMembers, {marginBottom: 30, marginTop: 10}]}>
                                {forumParticipants[forum.id]?.slice(0, 4).map((participant, index) => (

                                    <Image
                                        key={participant.user_id}
                                        style={appStyle[`suggestedMoreMembers${index}`]}
                                        source={{uri: `${SITE_URL}${participant.user[0].profile_picture}`}}
                                        resizeMode="cover"
                                    />

                                ))}
                                <Text style={[appStyle.suggestedMemberHeading2, {paddingTop: 10}]}>
                                    {forumParticipants[forum.id]?.length > 4 ? `+${forumParticipants[forum.id].length - 4}` : ''}
                                </Text>

                                {/*<Text style={styles.suggestedMemberHeading}>{member}</Text>*/}
                            </View>

                            <View style={[appStyle.dFlexJS, {paddingBottom: 10}]}>


                                {(userInfo.user.id !== forum.created_by) && (
                                    <TouchableOpacity style={[styles.left]}
                                                      onPress={() => handleSendJoinedForumRequest(forum.id)}

                                    >
                                        <Text style={{textAlign: 'center', color: '#6EB1FF', fontSize: 13,}}>
                                            {isParticipant[forum.id] ? 'Joined' : 'Join Now'}
                                        </Text>
                                    </TouchableOpacity>
                                )}

                                <View style={styles.right}>
                                    <View style={styles.centerView}>
                                        <TouchableOpacity
                                            onPress={() => shareItem(forum)}
                                        >
                                            <Image
                                                style={{width: 20, height: 20}}
                                                source={require('../../../assets/images/share.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleSavedForum(forum.id)}
                                        >
                                            <Image
                                                style={{width: 25, height: 25, marginLeft: 10}}
                                                source={forum.saved_forum
                                                    ? require('../../../assets/images/save-active.png')
                                                    : require('../../../assets/images/save.png')}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View>


                    </View>
                ))}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({

    forumInnerContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    forumItem: {
        width: '48%',
        marginBottom: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#aba3a3',
    },
    suggestedForumImage: {
        width: '100%',
        height: 100,
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10,
    },
    left: {
        flex: 5,
        borderWidth: 1,
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
        borderRadius: 50,
        padding: 6,
    },
    right: {
        marginLeft: 5,
        flex: 5,
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    suggestedForumContent: {
        paddingVertical: 10,
        paddingHorizontal: 10,
        // height:210,
    },
    suggestedMemberHeading: {
        lineHeight: 24,
        marginTop: -1,
        marginLeft: 5,
        color: '#aba3a3',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default ForumFilterData;
