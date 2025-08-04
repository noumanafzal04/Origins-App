import React, {useContext, useEffect, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import NavigationService from "../../../navigation/NavigationService";
import {SITE_URL} from "../../../config";
import {joinForum} from "../../forum/services/JoinForum";
import {AuthContext} from "../../../context/AuthContext";
import ErrorModal from "../../../components/modals/ErrorModal";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";

const SuggestedForums = ({navigation, forums}) => {
    const {userInfo} = useContext(AuthContext);
    const [localForums, setLocalForums] = useState([]);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleModalClose = () => {
        setErrorModalVisible(false);
        s
    };

    useEffect(() => {
        setLocalForums(forums);
    }, [forums]);


    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleSavedForum = async (forumId) => {
        try {
            const updatedForums = localForums.map(forum => {
                if (forum.id === forumId) {
                    const newSavedStatus = !forum.saved_forum;
                    return {...forum, saved_forum: newSavedStatus};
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


    const handleSendJoinedForumRequest = async (forumId) => {
        try {
            await joinForum(forumId, userInfo); // Assuming this sends the join request

            setLocalForums(prevForums =>
                prevForums.map(forum =>
                    forum.id === forumId
                        ? {
                            ...forum,
                            participants: [
                                {user_id: userInfo.user.id, user: [{profile_picture: userInfo.user.profile_picture}]},
                                ...forum.participants,
                            ],
                        }
                        : forum
                )
            );
        } catch (error) {
            openErrorModal(error.message);
        }
    };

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
        <View style={appStyle.suggestedForumCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{flexDirection: 'row'}}>
                    {localForums?.length > 0 && localForums.map((forum, index) => (
                        <View key={index} style={[appStyle.suggestedForumItem, {overflow: "hidden"}]}>
                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                            >
                                <Image
                                    // style={appStyle.suggestedForumImage}
                                    style={{width: '100%', height: 130}}
                                    source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                                    // source={require('../../../assets/images/suggested-forums.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <View style={appStyle.suggestedForumContent}>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => NavigationService.navigate('ForumDetail', {forumId: forum.id})}
                                >
                                    <Text style={appStyle.suggestedContentHeading1}>{forum.title}</Text>
                                </TouchableOpacity>
                                <Text style={[appStyle.suggestedContentHeading2, appStyle.pb10]}>
                                    {formatMembersCount(forum.participants.length)} members
                                </Text>

                                <View style={[appStyle.suggestedForumMembers, {marginBottom: 40}]}>
                                    {forum.participants.slice(0, 3).map((participant, index) => (
                                        <Image
                                            key={participant.user_id}
                                            style={appStyle[`suggestedMoreMembers${index}`]}
                                            source={{uri: `${SITE_URL}${participant.user[0].profile_picture}`}}
                                            resizeMode="cover"
                                        />

                                    ))}
                                    <Text style={appStyle.suggestedMemberHeading}>
                                        {forum.participants.length > 3 ? `+${forum.participants.length - 3} members` : ''}
                                    </Text>
                                </View>

                                <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                                    <View style={appStyle.dFlexJS}>

                                        {(userInfo.user.id !== forum.created_by) && (
                                            <TouchableOpacity
                                                onPress={() => handleSendJoinedForumRequest(forum.id)}
                                                style={[styles.left]}
                                                disabled={forum.participants.some(p => p.user_id === userInfo.user.id)} // Disable if user has joined
                                            >
                                                <Text style={{textAlign: 'center', color: '#6EB1FF', fontSize: 16}}>
                                                    {forum.participants.some(p => p.user_id === userInfo.user.id) ? 'Joined' : 'Join Now'}
                                                </Text>
                                            </TouchableOpacity>
                                        )}


                                    </View>
                                    <View style={appStyle.dFlexJE}>
                                        <TouchableOpacity
                                            onPress={() => shareItem(forum)}
                                        >
                                            <Image
                                                style={{width: 25, height: 24}}
                                                source={require('../../../assets/images/share.png')}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleSavedForum(forum.id)}
                                        >
                                            <Image
                                                style={{width: 25, height: 30, marginLeft: 15}}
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
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    left: {
        borderWidth: 1,
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
        borderRadius: 50,
        paddingVertical: 12,
        // paddingHorizontal: 60,
        width: "77%"
    },
    right: {
        marginLeft: 5,
        flex: 3,
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },

    // disabledButton: {
    //     backgroundColor: '#6EB1FF', // Light gray for disabled state
    //     opacity: 0.6,
    // }

});

export default SuggestedForums;
