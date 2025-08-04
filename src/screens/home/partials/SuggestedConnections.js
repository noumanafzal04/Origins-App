import React, {useCallback, useState} from 'react';
import {Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {SITE_URL} from "../../../config";
import navigationService from "../../../navigation/NavigationService";

import {handleSendConnectionRequest} from "../../connections/services/SendRequestConnection";
import {useFocusEffect} from "@react-navigation/native";
import {handleAcceptRequest} from "../../connections/services/AcceptRequest";
import {CheckIsUserConnections} from "../../connections/services/CheckIsUserConnections";
import {handleDeclineRequest} from "../../connections/services/DeclineRequest";

const SuggestedConnections = ({navigation, suggestedConnections, userInfo}) => {
    const [requestSend, setRequestSend] = useState(false);
    const [checkIsUserConnections, setCheckIsUserConnections] = useState([]);
    const [acceptRequest, setAcceptRequest] = useState(false);
    const [declineRequest, setDeclineRequest] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const suggestedUsers = suggestedConnections.filter(user => user.id !== userInfo.user.id).slice(0, 10);

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };

    const refreshConnections = () => {
        CheckIsUserConnections(userInfo, setCheckIsUserConnections, openErrorModal);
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
                    >
                        <View style={[appStyle.getConnected, {alignItems: "center"}]}>
                            <Image
                                style={{width: 14, height: 18}}
                                source={require('../../../assets/images/user-icon.png')}
                                resizeMode="contain"
                            />
                            <Text style={{color: '#6EB1FF', fontSize: 14, marginLeft: 8}}>Requested</Text>
                        </View>
                    </TouchableOpacity>
                );
            } else if (sender_id === user.id && receiver_id === userInfo.user.id && request_status === 0) {
                return (
                    <View style={[appStyle.dFlexJB]}>
                        <TouchableOpacity
                            onPress={() => handleAcceptRequestFunc(user.id)}
                            style={{marginRight: 4}}
                        >
                            <View style={appStyle.getConnected2}>
                                <Text style={{color: '#6EB1FF', fontSize: 10, marginLeft: 6}}>Accept</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleDeclineRequestFun(user.id)}
                        >
                            <View style={appStyle.getConnected2}>
                                <Text style={{color: '#6EB1FF', fontSize: 10, marginLeft: 6}}>Decline</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                );
            } else if (request_status === 1) {
                return (
                    <TouchableOpacity
                        onPress={() => navigationService.navigate('ChatView', {userId: user.id, userInfo})}
                    >
                        <View style={appStyle.getConnected}>
                            <Text style={{color: '#6EB1FF', fontSize: 14, marginLeft: 8}}>Message</Text>
                        </View>
                    </TouchableOpacity>
                );
            }
        }

        return (
            <TouchableOpacity
                onPress={() => handleSendRequest(user.id)}
            >
                <View style={[appStyle.getConnected, {alignItems: "center"}]}>
                    <Image
                        style={{width: 14, height: 18}}
                        source={require('../../../assets/images/user-icon.png')}
                        resizeMode="contain"
                    />
                    <Text style={{color: '#6EB1FF', fontSize: 14, marginLeft: 8}}>Connect</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[appStyle.suggestedCard]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{flexDirection: 'row'}}>
                    {suggestedUsers.map((user, index) => (
                        <View key={index} style={[appStyle.suggestedItem,{ width: 220}]}>
                            <View style={[appStyle.suggestedItemContent, appStyle.positionRelative]}>
                                <View style={appStyle.suggestedContentUserView}>
                                    <TouchableOpacity
                                        style={[appStyle.dFlexJE]}
                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                            userId: user.id,
                                            // user,
                                            userInfo,
                                            isFromHome: 1
                                        })}
                                    >
                                        <Image
                                            style={appStyle.suggestedContentUser}
                                            source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                </View>
                                <View style={[appStyle.suggestedItemLocation, {alignItems: "center"}]}>
                                    <TouchableOpacity
                                        style={[appStyle.dFlexJE]}
                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                            userId: user.id,
                                            // user,
                                            userInfo,
                                            isFromHome: 1
                                        })}
                                    >
                                        <Image
                                            // style={{width: 12, height: 16}}
                                            style={{width: 16, height: 20}}
                                            source={require('../../../assets/images/content-location.png')}
                                            // resizeMode="cover"
                                            resizeMode="contain"
                                        />
                                        <Text
                                            style={{
                                                color: '#fff',
                                                fontSize: 12,
                                                marginLeft: 7
                                            }}>{user.source ?? ''}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={{marginTop: 20}}>
                                <View style={{display: 'flex', textAlign: 'center', alignItems: 'center'}}>
                                    <TouchableOpacity
                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                            userId: user.id,
                                            // user,
                                            userInfo,
                                            isFromHome: 1
                                        })}
                                    >
                                        <View style={[appStyle.dFlex, {alignItems: 'center', flexDirection: 'column'}]}>

                                            <Text style={[appStyle.suggestedUserName]}>{user.name}</Text>
                                            <Text style={{
                                                color: '#8f8d8d',
                                                fontSize: 13,
                                                fontWeight: 400
                                            }}>({user.user_name ?? 'username'})</Text>
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <View style={{
                                    marginTop: 8,
                                    marginBottom: 5,
                                    flexDirection: "row",
                                    gap: 5,
                                    justifyContent: "center",
                                    alignItems: "center",
                                    paddingHorizontal: 5
                                }}>
                                    <Image style={{width: 15, height: 15}} resizeMode="contain"
                                           source={require("../../../assets/images/suggested-connection-building.png")}/>
                                    <Text style={{fontSize: 13, fontWeight: "500", color: "#00000080"}}>
                                        {user.location.city}
                                    </Text>

                                </View>

                                {/*{ user.distance !== 'No location data available' &&(*/}
                                <View style={{
                                    marginTop: 8,
                                    marginBottom: 5,
                                    flexDirection: "row",
                                    gap: 5,
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}>
                                    <Image style={{width: 15, height: 15}} resizeMode="contain"
                                           source={require("../../../assets/images/map-pin.png")}/>
                                    <Text style={{fontSize: 10, fontWeight: "500", color: "#00000080"}}>
                                        {user.distance ?? ''}
                                    </Text>

                                </View>
                                {/*) }*/}

                            </View>
                            {renderConnectionButton(user)}

                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({});

export default SuggestedConnections;
