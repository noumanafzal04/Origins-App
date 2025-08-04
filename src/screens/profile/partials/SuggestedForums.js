import React, {useEffect, useRef, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import Modal from "react-native-modal";
import EditDeleteModal from "../../../components/EditDeleteModal";
import {BASE_URL, SITE_URL} from "../../../config";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {joinForum} from "../../forum/services/JoinForum";
import NavigationService from "../../../navigation/NavigationService";
import {shareItem} from "../../../components/share/ShareUtil";

const SuggestedForums = ({navigation, forums, userInfo, userId, setIsDeleted,shouldRestrictView}) => {
    const [member] = useState('Hana Rentz PhD...');
    const userForums = forums.filter(forum => forum.created_by === userId);
    const [isModal2Visible, setIsModal2Visible] = useState(false);

    const [forumParticipants, setForumParticipants] = useState([]);
    const [savedForums, setSavedForums] = useState([]);
    const [isParticipant, setIsParticipant] = useState(false);
    const [localForums, setLocalForums] = useState([]);
    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isModalEditOrDeleteVisible, setIsModalEditOrDeleteVisible] = useState(false);


    const openEditOrDeleteModal = (postId, event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setSelectedPostId(postId);
        setIsModalEditOrDeleteVisible(true);
    }


    const closeEditOrDeleteModal = () => {
        setIsModalEditOrDeleteVisible(false);
        setSelectedPostId(null);
    }

    useEffect(() => {
        // Initialize localForums to the incoming forums prop
        setLocalForums(forums);
    }, [forums]);


    useFocusEffect(
        React.useCallback(() => {
            getForumParticipants();
        }, [userInfo])
    );

    const handleSavedForum = async (forumId) => {
        try {
            // Update local state to toggle saved_forum status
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
            console.log("error" + error)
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

    return (
        <View style={appStyle.suggestedForumCard}>
            {localForums?.length > 0 ? localForums.map((forum, index) => (
                <View key={index} style={[appStyle.suggestedForumItem2, appStyle.mb15]}>
                    <View style={styles.suggestedForumImageView}>
                        <TouchableOpacity
                            onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                            disabled={shouldRestrictView}
                        >
                            <Image
                                style={styles.suggestedForumImage}
                                source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>
                    </View>
                    <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.pt10]}>
                        <View style={appStyle.dFlexJS}>
                            <Text style={appStyle.pageHeading1}>{forum.title}</Text>
                        </View>
                        <View style={appStyle.dFlexJE}>
                            {(userInfo.user.id === userId) && (

                                <TouchableOpacity
                                    onPress={(event) => openEditOrDeleteModal(forum.id, event)}
                                >
                                    <Image
                                        style={{width: 28, height: 38}}
                                        source={require('../../../assets/images/three-dots.png')}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                    <View style={[appStyle.px20, appStyle.ps3]}>
                        <Text style={appStyle.suggestedContentHeading2}>
                            {formatMembersCount(forumParticipants[forum.id]?.length || 0)} members
                        </Text>
                    </View>
                    <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.pb20]}>
                        <View style={appStyle.dFlexJS}>
                            <Image
                                style={{width: 35, height: 35, borderRadius: 50}}
                                source={{uri: `${SITE_URL}${forum.user[0].profile_picture}`}}
                                resizeMode="cover"
                            />
                            <Text style={styles.textMember}>{forum.user[0].user_name}</Text>
                        </View>
                        <View style={[appStyle.dFlexJE]}>
                            <TouchableOpacity
                                onPress={() => shareItem(forum)}
                                disabled={shouldRestrictView}
                            >
                                <Image
                                    style={{width: 24, height: 23}}
                                    source={require('../../../assets/images/share.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => handleSavedForum(forum.id)}
                                disabled={shouldRestrictView}
                            >
                                <Image
                                    style={{width: 25, height: 30, marginLeft: 10}}
                                    source={forum.saved_forum
                                        ? require('../../../assets/images/save-active.png')
                                        : require('../../../assets/images/save.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )) : (
                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                    <Image
                        style={{width: 100, height: 100, marginBottom: 20}}
                        source={require('../../../assets/images/no-data.png')}
                        resizeMode="cover"
                    />
                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Forum Uploaded Yet!</Text>
                </View>
            )}

            {isModalEditOrDeleteVisible && (
                <EditDeleteModal
                    isVisible={isModalEditOrDeleteVisible}
                    closeModal={closeEditOrDeleteModal}
                    selectedModalPosition={selectedModalPosition}
                    postType="forum"
                    postId={selectedPostId}
                    userInfo={userInfo}
                    setIsDeleted={setIsDeleted}
                />
            )}

            {/*<Modal*/}
            {/*    transparent={true}*/}
            {/*    visible={isModal2Visible}*/}
            {/*    onBackdropPress={closeModal2}*/}
            {/*    style={[styles.modalOpen2, {top: selectedModalPosition.y}]}*/}
            {/*>*/}
            {/*    <View style={styles.modalContainer}>*/}
            {/*        <View style={[appStyle.ps15]}>*/}
            {/*            <TouchableOpacity style={appStyle.dFlexJS}>*/}
            {/*                <Image*/}
            {/*                    style={{width: 25, height: 25}}*/}
            {/*                    source={require('../../../assets/images/edit.png')}*/}
            {/*                    resizeMode="cover"*/}
            {/*                />*/}
            {/*                <Text style={[appStyle.heading2, appStyle.ml15]}>Edit</Text>*/}
            {/*            </TouchableOpacity>*/}
            {/*        </View>*/}
            {/*        <View style={appStyle.bottomBorder}></View>*/}
            {/*        <View style={[appStyle.ps15]}>*/}
            {/*            <TouchableOpacity style={appStyle.dFlexJS}>*/}
            {/*                <Image*/}
            {/*                    style={{width: 25, height: 25}}*/}
            {/*                    source={require('../../../assets/images/delete.png')}*/}
            {/*                    resizeMode="cover"*/}
            {/*                />*/}
            {/*                <Text style={[appStyle.heading2, appStyle.ml15]}>Edit</Text>*/}
            {/*            </TouchableOpacity>*/}
            {/*        </View>*/}
            {/*    </View>*/}
            {/*</Modal>*/}
        </View>
    )
}

const styles = StyleSheet.create({
    left: {
        flex: 7,
        flexDirection: 'row',
        alignItems: 'center'
    },
    right: {
        marginLeft: 5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        flex: 3,
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textMember: {
        paddingLeft: 10,
        color: '#aba3a3',
        fontSize: 14,
        fontWeight: '600',
    },
    suggestedForumImageView: {
        width: '100%',
        height: 130,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    suggestedForumImage: {
        width: '100%',
        height: '100%',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },

});

export default SuggestedForums;
