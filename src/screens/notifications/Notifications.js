import React, {useContext, useState} from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {BASE_URL, SITE_URL} from "../../config";
import axios from "axios";
import SmallLoader from "../../components/loader/SmallLoader";
import navigationService from "../../navigation/NavigationService";

const Notifications = ({navigation}) => {
    const {userInfo} = useContext(AuthContext);
    const [userConnectionRequests, setUserConnectionRequests] = useState([]);
    const [userNotifications, setUserNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [acceptRequest, setAcceptRequest] = useState(false);
    const [declineRequest, setDeclineRequest] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            setUserConnectionRequests([]);
            getUserRequests();
        }, [userInfo, acceptRequest, declineRequest])
    );

    useFocusEffect(
        React.useCallback(() => {
            setUserNotifications([]);
            setPage(1);
            setHasMore(true);
            getUserNotification(1);
        }, [userInfo])
    );


    const getUserRequests = async () => {
        setIsLoading(true);
        try {
            setUserConnectionRequests([]);
            const response = await fetch(BASE_URL + `/connection/getPendingConnectionRequests`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });
            setIsLoading(false);
            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserConnectionRequests(result.data);
                    setIsLoading(false);
                }
            }
        } catch (error) {
            setIsLoading(false);
            console.log('Something went wrong please try again.!');
        }
    };

    const getUserNotification = async (pageNumber = page) => {
        if (!hasMore && pageNumber !== 1) return; // Exit if no more pages and not initial load

        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/notifications/get?page=${pageNumber}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.status === 200) {
                const result = await response.json();

                // Extract the nested data array for notifications
                const newNotifications = Array.isArray(result.data.data) ? result.data.data : [];

                // Check if there are more pages of data to load
                setHasMore(pageNumber < result.data.last_page);

                // Append the new notifications to the existing state
                setUserNotifications((prevNotifications) => [
                    ...(Array.isArray(prevNotifications) ? prevNotifications : []),
                    ...newNotifications,
                ]);

                // Update the page number if there are more pages to fetch
                if (pageNumber < result.data.last_page) setPage(pageNumber + 1);
            }
        } catch (error) {
            console.log('Something went wrong, please try again!');
        } finally {
            setIsLoading(false);
        }
    };

    const loadMoreNotifications = () => {
        if (hasMore) getUserNotification(page);
    };

    const handleAcceptRequestFunc = (user_id) => {
        setAcceptRequest(false);

        const formData = new FormData();
        formData.append('user_id', user_id);

        axios
            .post(
                `${BASE_URL}/connection/acceptConnection`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                },
            )
            .then(async res => {
                if (res.status === 200) {
                    console.log("Accept Successfully...");
                    Alert.alert("Request Accepted");
                    setAcceptRequest(true);
                    setTimeout(() => {
                        setAcceptRequest(false);
                    }, 3000);
                }
            })
            .catch(error => {
                if (error.response && (error.response.status === 401)) {
                    console.log(error.response)
                } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                    if (error.response.data && error.response.data.errors) {
                        const responseResult = error.response.data.errors;
                        const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                        console.log("errorMessages 1 ")
                    } else {
                        console.log("errorMessages 2 ")
                    }
                } else {
                    console.log("Something went wrong please try again.!")
                }
            });

    };

    const handleDeclinRequest = (user_id) => {
        setDeclineRequest(false);
        const formData = new FormData();
        formData.append('user_id', user_id);

        axios
            .post(
                `${BASE_URL}/connection/rejectConnection`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                },
            )
            .then(async res => {
                if (res.status === 200) {
                    console.log("Declines Successfully...");
                    Alert.alert("Request Declined")
                    setDeclineRequest(true);
                    setTimeout(() => {
                        setDeclineRequest(false);
                    }, 3000);
                }
            })
            .catch(error => {
                if (error.response && (error.response.status === 401)) {
                    console.log(error.response)
                } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                    if (error.response.data && error.response.data.errors) {
                        const responseResult = error.response.data.errors;
                        const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                        console.log("errorMessages 1 ")
                        console.log(errorMessages)
                    } else {
                        console.log("errorMessages 2 ")
                        console.log(errorMessages)
                    }
                } else {
                    console.log("Something went wrong please try again.!")
                }
            });

    };

    const calculateTimeAgo = (createdAt) => {
        const currentDate = new Date();
        const seconds = Math.floor((currentDate.getTime() - new Date(createdAt).getTime()) / 1000);

        if (seconds < 60) {
            return 'just now';
        } else if (seconds < 3600) {
            return `${Math.floor(seconds / 60)}m ago`;
        } else if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)}h ago`;
        } else if (seconds < 2592000) {
            return `${Math.floor(seconds / 86400)}d ago`;
        } else if (seconds < 31536000) {
            return `${Math.floor(seconds / 2592000)}mo ago`;
        } else {
            return `${Math.floor(seconds / 31536000)}y ago`;
        }
    };

    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Notifications</Text>
                </View>
            </View>

            <ScrollView style={{flex: 1}}>
                {userConnectionRequests?.length > 0 && (
                    <>
                        <View style={[appStyle.ps20, appStyle.px20]}>
                            <Text style={[styles.weakDay]}>Requests</Text>
                        </View>

                        <View style={[styles.todayData, {paddingTop: 20}]}>
                            {userConnectionRequests.map((user, index) => (
                                <View key={index} style={{paddingTop: 15}}>
                                    <View
                                        style={[appStyle.dFlex, {marginBottom: 15, flex: 1, paddingHorizontal: 15}]}
                                    >
                                        <View style={{flex: 0.1}}>
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                onPress={() => navigationService.navigate('ConnectionProfile', {
                                                    userId: user.sender_id,
                                                    // user,
                                                    userInfo
                                                })}
                                            >
                                                <Image
                                                    style={{width: 45, height: 45, borderRadius: 50}}
                                                    source={{uri: `${SITE_URL}${user.profile_picture}`}}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                        </View>
                                        <View style={{flex: 0.9, marginLeft: 20}}>
                                            <View style={[appStyle.flex]}>
                                                <Text style={styles.membersName}>{user.name}, send you a connection
                                                    request.</Text>


                                                <View style={[appStyle.ps10, appStyle.dFlexJS]}>
                                                    <TouchableOpacity
                                                        style={[styles.btnPrimaryOutline, appStyle.w33, appStyle.mr5]}

                                                        onPress={() => handleDeclinRequest(user.sender_id)}

                                                    >
                                                        <Text style={[styles.btnTextPrimary, {color: '#1B4080'}]}>
                                                            Reject
                                                        </Text>

                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        style={[styles.btnPrimary, appStyle.w33, appStyle.mx0]}
                                                        onPress={() => handleAcceptRequestFunc(user.sender_id)}

                                                    >
                                                        <Text style={[styles.btnTextWhite]}>
                                                            Accept
                                                        </Text>

                                                    </TouchableOpacity>
                                                </View>

                                                <Text
                                                    style={{
                                                        color: '#918b8b',
                                                        fontSize: 16
                                                    }}>{calculateTimeAgo(user.created_at)}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={[styles.borderBottom]}></View>
                                </View>
                            ))}

                        </View>
                    </>
                )}

                {userNotifications?.length > 0 && (
                    <>
                        <View style={[appStyle.ps20, appStyle.px20]}>
                            <Text style={[styles.weakDay]}>Notifications</Text>
                        </View>

                        {userNotifications.map((notification, index) => {
                            const parsedData = JSON.parse(notification.data).data;
                            const message = parsedData.message;
                            const userId = parsedData.user_id;
                            const profilePicture = parsedData.profile_picture;
                            return (
                                <View key={index}
                                      style={[appStyle.ps15, appStyle.px20, appStyle.dFlex, styles.borderBottomLight]}>
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={() => navigationService.navigate('ConnectionProfile', {
                                            userId: userId,
                                            // user,
                                            userInfo
                                        })}
                                        style={{justifyContent: "center"}}
                                    >
                                        {profilePicture && (
                                            <Image
                                                style={{width: 45, height: 45, borderRadius: 50}}
                                                source={{uri: `${SITE_URL}${profilePicture}`}}
                                            />
                                        )}
                                    </TouchableOpacity>
                                    <View style={[appStyle.flex, appStyle.ml10, {flex: 1}]}>
                                        <Text style={styles.notifyDesc}>
                                            {message}
                                        </Text>
                                        <Text style={{
                                            color: '#918b8b',
                                            fontSize: 16
                                        }}>
                                            {/*{notification.created_at}*/}
                                            {calculateTimeAgo(notification.created_at)}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}

                        {hasMore && (
                            <View style={{paddingVertical: 40, alignItems: 'center'}}>
                                <TouchableOpacity onPress={loadMoreNotifications}>
                                    <Text style={{fontSize: 15, fontWeight: 600, color: '#6EB1FF'}}>Load More</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>

                )}

                {userNotifications?.length === 0 && userConnectionRequests?.length === 0 && (
                    <View style={[appStyle.centerView, {flex: 1, justifyContent: 'center'}]}>
                        <Text style={{
                            fontSize: 20,
                            fontWeight: '600',
                            color: '#00000060',
                            textAlign: 'center',
                            marginTop: 50
                        }}>
                            No Notifications Available
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#ffffff',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    weakDay: {
        color: '#000000',
        fontSize: 18,
        fontWeight: '600',
    },
    todayData: {
        backgroundColor: '#F1F6FC',
    },
    previousData: {
        backgroundColor: '#fff',
    },
    membersName: {
        color: '#000',
        fontSize: 15,
        fontWeight: '400',
    },
    notifyDesc: {
        color: '#504e4e',
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 22,
        paddingRight: 5,
        paddingBottom: 3
    },
    borderBottom: {
        borderWidth: 0.5,
        borderColor: '#00000050',
    },
    borderBottomLight: {
        borderBottomWidth: 0.7,
        borderBottomColor: '#0c0b0b'
    },
    btnPrimaryOutline: {
        paddingVertical: 7,
        paddingHorizontal: 10,
        borderRadius: 10,
        borderWidth: 1,
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
    },
    btnPrimary: {
        backgroundColor: '#6EB1FF', // Button background color
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 10,
    },

    btnTextWhite: {
        textAlign: 'center',
        fontSize: 15,
        fontWeight: '400',
        color: '#ffffff'
    },
    btnTextPrimary: {
        textAlign: 'center',
        fontSize: 15,
        fontWeight: '400',
    },


});
export default Notifications;
