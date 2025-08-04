import React, {useContext, useState, useEffect} from 'react';
import {Alert, Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import {BASE_URL, SITE_URL} from "../../../config";
import {AuthContext} from "../../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";

const Header = ({navigation}) => {
    const {userInfo} = useContext(AuthContext);
    const [userData, setUserData] = useState([]);

    const [userConnectionRequests, setUserConnectionRequests] = useState([]);

    useEffect(() => {
        userProfile();
        getUserRequests();
    }, [userInfo]);


    useFocusEffect(
        React.useCallback(() => {
            userProfile();
            getUserRequests();
        }, [userInfo])
    );

    const getUserRequests = async () => {
        try {
            setUserConnectionRequests([]);
            const response = await fetch(BASE_URL + `/connection/getPendingConnectionRequests`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserConnectionRequests(result.data);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };

    const userProfile = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/get`, {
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
            console.log('Something went wrong please try again.!');
        }
    };

    return (
        <View
            style={[
                appStyle.homeHeader,
                appStyle.dFlex,
                appStyle.JustifyContentBetween,
                appStyle.alignItemCenter,
                appStyle.px20,
                {
                    paddingTop: Platform.OS === 'ios' ? 55 : 15,
                }
                // appStyle.header,
            ]}
        >
            <View>
                <TouchableOpacity
                    onPress={() => navigation.navigate('ProfileSidebar',{userData})}
                    activeOpacity={1}
                >
                    {
                        userData.profile_picture !== null ? (
                            <Image
                                style={styles.profile}
                                source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={[appStyle.dFlexJS, appStyle.centerView, {
                                backgroundColor: '#6EB1FF',
                                width: 45,
                                height: 45,
                                borderRadius: 50
                            }]}>
                                <Text style={{fontSize: 24, color: '#ffffff', fontWeight: 400}}>
                                    {userData.name ? userData.name.charAt(0) : ''}
                                </Text>
                            </View>
                        )
                    }

                </TouchableOpacity>
            </View>
            <View style={{paddingHorizontal: 2, paddingVertical: 1}}>
                <View
                    // onPress={() => navigation.navigate('HomeScreen')}
                >
                    <Image
                        source={require('../../../assets/images/logo/logo.png')}
                        style={styles.logo}
                    />
                </View>
            </View>
            <View>
                <TouchableOpacity
                    onPress={() => {
                        navigation.navigate('Notifications');
                    }}
                >
                    <View style={{position: 'relative'}}>
                        <Image
                            source={require('../../../assets/images/Bell.png')}
                            style={styles.icon}
                            resizeMode="contain"
                        />

                        {(userData.notifications > 0 || userConnectionRequests.length > 0) && (
                            <Image
                                source={require('../../../assets/images/bell-icon.png')}
                                style={{width: 12, height: 12, position: 'absolute', left: 16, top: 6}}
                                resizeMode="cover"
                            />
                        )}

                    </View>

                </TouchableOpacity>
                {/*<View*/}
                {/*    style={[appStyle.homeHeader, appStyle.dFlex, appStyle.JustifyContentBetween, appStyle.alignItemCenter]}>*/}
                {/*    <View>*/}
                {/*       */}
                {/*    </View>*/}
                {/*</View>*/}
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    profile: {
        width: 45,
        height: 45,
        borderRadius: 50,

    },
    logo: {
        width: 140,
        height: 42
    },
    icon: {
        width: 30,
        height: 38
    },
    sidebarIcon: {
        width: 24,
        height: 24
    },
    sidebarIcon1: {
        width: 24,
        height: 26
    },
    modal: {
        margin: 0,
        justifyContent: 'flex-start',
    },
    modalContainer: {
        backgroundColor: '#fff',
        height: '100%',
        width: '80%',
        marginRight: 'auto',
        padding: 20,
    },

    modalContainer1: {
        flex: 1,
        width: '100%',
        // height: 300,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent1: {
        backgroundColor: 'white',
        padding: 5,
        // height: 160,

        paddingVertical: 10,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },
    redDot: {
        position: 'absolute',
        top: -1, // Adjust the top position as needed
        right: 2, // Adjust the right position as needed
        width: 8,
        height: 8,
        borderRadius: 5,
        backgroundColor: 'red',
    },


});

export default Header;
