import React, {useContext, useState} from "react";
import {
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    Touchable,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {CheckBox} from 'react-native-elements';
import {BASE_URL, SITE_URL} from "../../config";
import navigationService from "../../navigation/NavigationService";
import {useFocusEffect} from "@react-navigation/native";
import {GetEventTopics} from "../forum/topics/services/GetEventTopics";

const Members = ({navigation, route}) => {
    const {forumParticipants, forumId, userInfo} = route.params;
    const [searchQuery, setSearchQuery] = useState('');

    const [forumParticipants1, setForumParticipants1] = useState([]);


    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && forumId) {

                getForumParticipants();
            }
        }, [userInfo, forumId])
    );

    const getForumParticipants = async () => {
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
                        setForumParticipants1([currentUser, ...participants]);

                        // console.log("forumParticipants")
                        // console.log(forumParticipants)
                    } else {
                        setForumParticipants1(participants);
                    }

                    // console.log(forumParticipants)
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };


    const filteredParticipants = forumParticipants1.filter(participant =>
        participant.user[0].name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB, appStyle.px20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigationService.navigate('ForumDetail', {
                            forumId
                        })}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Members</Text>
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
                                    placeholder="Search member here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchQuery}
                                    onChangeText={text => setSearchQuery(text)}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            </View>
            <ScrollView style={{marginBottom: 20}} showsVerticalScrollIndicator={false}>

                {filteredParticipants.map((participant, index) => (

                    <View key={index} style={[appStyle.px20, appStyle.ps20, appStyle.bottomBorder]}>

                        <View style={appStyle.dFlexJB}>
                            {
                                userInfo.user.id === participant.user_id ? (
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={() => navigationService.navigate('Profile', {
                                            userId: participant.user_id,
                                            userInfo
                                        })}
                                    >
                                        <View style={appStyle.dFlexJS}>

                                            <Image
                                                style={appStyle.userHW}
                                                source={{uri: `${SITE_URL}${participant.user[0].profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                            <Text style={[appStyle.h3, appStyle.ml10]}>{participant.user[0].name}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                            userId: participant.user_id,
                                            userInfo
                                        })}
                                    >
                                        <View style={appStyle.dFlexJS}>

                                            <Image
                                                style={appStyle.userHW}
                                                source={{uri: `${SITE_URL}${participant.user[0].profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                            <Text style={[appStyle.h3, appStyle.ml10]}>{participant.user[0].name}</Text>
                                        </View>
                                    </TouchableOpacity>
                                )}

                        </View>

                    </View>
                ))}
            </ScrollView>

        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 30,
        backgroundColor: '#ffffff',
    },
    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },

});
export default Members;
