import React, {useCallback, useContext, useEffect, useState} from "react";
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
import {getUserSuggestedConnections} from "./services/GetSuggestedConnection";
import {AuthContext} from "../../context/AuthContext";
import {CheckIsUserConnections} from "./services/CheckIsUserConnections";
import {handleSendConnectionRequest} from "./services/SendRequestConnection";
import {handleAcceptRequest} from "./services/AcceptRequest";
import {handleDeclineRequest} from "./services/DeclineRequest";


const ConnectionTypes = ({navigation, route}) => {
    const {userID, userInfo, title, isFromHome = false} = route.params;
    const [userConnections, setUserConnections] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    const [requestSend, setRequestSend] = useState(false);
    const [checkIsUserConnections, setCheckIsUserConnections] = useState([]);
    const [acceptRequest, setAcceptRequest] = useState(false);
    const [declineRequest, setDeclineRequest] = useState(false);

    useFocusEffect(
        useCallback(() => {
            getUserFriendsConnections();
        }, [userID])
    );

    const getUserFriendsConnections = async () => {
        try {
            const response = await fetch(BASE_URL + `/connection/getUserFriends/${userID}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserConnections(result.data);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };

    const filteredConnections = userConnections.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );


    const refreshConnections = () => {
        CheckIsUserConnections(userInfo, setCheckIsUserConnections, '');
    };

    useFocusEffect(
        useCallback(() => {
            refreshConnections();
        }, [requestSend, acceptRequest, declineRequest])
    );

    const handleSendRequest = (receiverId) => {
        handleSendConnectionRequest(receiverId, userInfo, setRequestSend)
            .then(() => {
                setRequestSend(true);
                setTimeout(() => setRequestSend(false), 1000); // Delay resetting state to ensure re-render
                refreshConnections();
            })
            .catch((error) => {
                console.log(error.message);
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
                console.log(error.message);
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
                console.log(error.message);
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
                    <TouchableOpacity style={styles.connectionBtn2}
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


    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB, appStyle.px20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    {
                        title === "Connections" ? (

                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => navigation.goBack()}

                                // onPress={() => navigationService.navigate('ConnectionProfile', {
                                //     userId: userID,
                                //     userInfo,
                                //     isFromHome: 3
                                // })}
                            >
                                <Image
                                    source={require('../../assets/images/back.png')}
                                    resizeMode="cover"
                                    style={styles.back}
                                />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => navigation.goBack()}

                                // onPress={() => navigationService.navigate('Index')}
                            >
                                <Image
                                    source={require('../../assets/images/back.png')}
                                    resizeMode="cover"
                                    style={styles.back}
                                />
                            </TouchableOpacity>
                        )}


                    <Text style={appStyle.pageHeading1}>{title ?? ''}</Text>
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
                                    placeholder="Search connection here"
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
                {
                    filteredConnections?.length > 0 ? (
                        filteredConnections.map((user, index) => (
                            <View key={index} style={[appStyle.px20, appStyle.ps20, appStyle.bottomBorder]}>
                                {
                                    title === "Connections" ? (
                                        <View style={appStyle.dFlexJB}>

                                            {
                                                userInfo.user.id === user.id ? (
                                                    <TouchableOpacity
                                                        activeOpacity={1}
                                                        onPress={() => navigationService.navigate('Profile')}
                                                    >
                                                        <View style={appStyle.dFlexJS}>

                                                            <Image
                                                                style={appStyle.userHW}
                                                                source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                                resizeMode="cover"
                                                            />
                                                            <Text
                                                                style={[appStyle.h3, appStyle.ml10]}>{user.name} (You)</Text>

                                                        </View>

                                                    </TouchableOpacity>
                                                ) : (
                                                    <TouchableOpacity
                                                        activeOpacity={1}
                                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                                            userId: user.id,
                                                            userInfo,
                                                            isFromHome: 2
                                                        })}
                                                    >
                                                        <View style={[appStyle.dFlexJB, {width: '100%'}]}>
                                                            <View style={appStyle.dFlexJS}>

                                                                <Image
                                                                    style={appStyle.userHW}
                                                                    source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                                    resizeMode="cover"
                                                                />
                                                                <Text
                                                                    style={[appStyle.h3, appStyle.ml10]}>{user.name}</Text>
                                                            </View>

                                                            <View style={appStyle.dFlexJE}>
                                                                {renderConnectionButton(user)}
                                                            </View>
                                                        </View>
                                                    </TouchableOpacity>
                                                )
                                            }


                                        </View>
                                    ) : (
                                        <View style={appStyle.dFlexJB}>
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                onPress={() => navigationService.navigate('ChatView', {
                                                    userId: user.id,
                                                    userInfo
                                                })}
                                            >
                                                <View style={[appStyle.dFlexJB, {width: '100%'}]}>

                                                    <View style={appStyle.dFlexJS}>

                                                        <Image
                                                            style={appStyle.userHW}
                                                            source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                            resizeMode="cover"
                                                        />
                                                        <Text style={[appStyle.h3, appStyle.ml10]}>{user.name}</Text>
                                                    </View>

                                                    <View style={appStyle.dFlexJE}>
                                                        <TouchableOpacity style={styles.connectionBtn2}
                                                                          onPress={() => navigationService.navigate('ChatView', {
                                                                              userId: user.id,
                                                                              userInfo
                                                                          })}
                                                        >
                                                            <View>
                                                                <Text style={{
                                                                    color: '#ffffff',
                                                                    fontSize: 13,
                                                                    marginLeft: 0
                                                                }}>Message</Text>
                                                            </View>
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                            </TouchableOpacity>
                                        </View>
                                    )
                                }
                            </View>
                        ))
                    ) : (
                        <>
                            <View>
                                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No result
                                        found</Text>
                                </View>
                            </View>

                        </>
                    )
                }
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


    connectionBtn: {
        backgroundColor: '#1B4080',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 50,
    },
    connectionBtn2: {
        backgroundColor: '#6EB1FF',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 50,
    },

});
export default ConnectionTypes;
