import React, {useContext, useEffect, useState} from "react";
import {Image, Platform, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import ConfirmUserLogoutModal from "../../../components/ConfirmUserLogoutModal";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NavigationService from "../../../navigation/NavigationService";
import {BASE_URL, SITE_URL} from "../../../config";
import {useFocusEffect} from "@react-navigation/native";
import {AuthContext} from "../../../context/AuthContext";
import Loader from "../../../components/loader/Loader";
import SmallLoader from "../../../components/loader/SmallLoader";
import BlockedUsers from "../BlockedUsers";
import DeleteAccountModal from "../../../components/DeleteAccountModal";

const ProfileSidebar = ({navigation, route}) => {
    const [isEnabled, setIsEnabled] = useState(false);
    const [isUserLogoutModal, setIsUserLogoutModal] = useState(false);
    const {userData} = route.params;
    const [isDeleteAccountModal, setIsDeleteAccountModal] = useState(false);
    const {userInfo, logout} = useContext(AuthContext);
    // const [userData, setUserData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const toggleSwitch = () => {
        setIsEnabled(previousState => !previousState);
    };

    const openDeleteAccountModal = () => {
        setIsDeleteAccountModal(true);
    }

    const closeDeleteAccountModal = () => {
        setIsDeleteAccountModal(false);
    }


    // useEffect(() => {
    //     setUserData(userProfile);
    //     console.log('User Profile from context:', userProfile);
    // }, []);

    const handleDeleteAccount = async () => {
        try {
            // Call the delete user API
            const response = await fetch(`${BASE_URL}/user/deleteUser`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.status === 200) {
                const result = await response.json();
                console.log('Account deleted successfully');

                // Clear user data from storage
                await AsyncStorage.removeItem('userInfo');

                logout();
                closeDeleteAccountModal();
                setTimeout(() => {
                    NavigationService.navigate('Signin');
                }, 1000);

            } else {
                console.log('Failed to delete account. Status:', response.status);
            }
        } catch (error) {
            console.log('Error while deleting account:', error);
        }
    }

    // useFocusEffect(
    //     React.useCallback(() => {
    //         userProfile();
    //     }, [userInfo])
    // );
    //
    // const userProfile = async () => {
    //     setIsLoading(true);
    //     try {
    //         const response = await fetch(BASE_URL + `/user/get`, {
    //             method: 'GET',
    //             headers: {
    //                 Authorization: `Bearer ${userInfo.token}`,
    //                 'Content-Type': 'application/json',
    //             }
    //         });
    //
    //         setIsLoading(false);
    //
    //         if (response.status === 200) {
    //             setIsLoading(false);
    //
    //             const result = await response.json();
    //             if (result && result.data) {
    //                 setUserData(result.data[0]);
    //                 setIsLoading(false);
    //             }
    //         }
    //     } catch (error) {
    //         setIsLoading(false);
    //         console.log('Something went wrong please try again.!');
    //     }
    // };


    const openConfirmLogoutModal = async () => {

        logout();
        // try {
        //     console.log('Logging out...');
        //     await AsyncStorage.removeItem('userInfo');
        //     console.log('Logout successful.');
        //     // Navigate to the login screen
        //     NavigationService.navigate('Signin');
        // } catch (error) {
        //     console.log('Error while logging out:', error);
        // }
    };

    const closeConfirmLogoutModal = () => {
        setIsUserLogoutModal(false);
    }


    return (
        <View style={[styles.container]}>

            {/*{isLoading && <Loader/>}*/}

            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Profile</Text>
                </View>
            </View>

            {/*Profile Section*/}

            <View style={[appStyle.ps20, appStyle.px20]}>
                <TouchableOpacity
                    activeOpacity={1}
                    style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20, styles.borderView]}
                    onPress={() => navigation.navigate('Profile')}
                >
                    <View style={[appStyle.dFlexJS, {width: '90%'}]}>
                        <TouchableOpacity activeOpacity={1} onPress={() => navigation.navigate('Profile')}>

                            {
                                userData.profile_picture !== null ? (
                                    <Image
                                        style={appStyle.userHW55}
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
                        <View style={[appStyle.flex, appStyle.ml10, {flex: 1}]}>
                            <Text style={styles.userName}>{userData.name ?? ''}</Text>
                            {userData.residence && userData.residence[0] && (
                                <>
                                    {
                                        console.log(userData.residence[0]?.country_id)
                                    }
                                    <Text style={{color: '#5e5c5c', fontSize: 12, fontWeight: '400'}}>
                                        {userData.residence[0]?.city?.name}
                                        {userData.residence[0]?.country_id === 233 ? `, ${userData.residence[0]?.state?.name}` : ''}
                                        {`, ${userData.residence[0]?.country?.name}`}
                                    </Text>

                                </>
                            )}

                        </View>
                    </View>
                    <View>
                        <TouchableOpacity onPress={openConfirmLogoutModal}>
                            <Image
                                style={{height: 30, width: 30}}
                                source={require('../../../assets/images/logout.png')}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20]}
                              onPress={() => navigation.navigate('ChangePassword', {userData})}
            >
                <View style={[appStyle.dFlexJS]}>
                    <Image
                        style={styles.optionsImg}
                        source={require('../../../assets/images/lock.png')}
                        resizeMode="cover"
                    />
                    <Text style={[appStyle.homeHeading1, appStyle.ml10]}>Change Password</Text>
                </View>
                <View style={appStyle.dFlexJE}>
                    <Image
                        style={{width: 30, height: 33}}
                        source={require('../../../assets/images/chevron-left.png')}
                        resizeMode="cover"
                    />
                </View>
            </TouchableOpacity>
            {/*<View style={appStyle.bottomBorder}></View>*/}

            {/*<View style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20]}>*/}
            {/*    <View style={[appStyle.dFlexJS]}>*/}
            {/*        <Image*/}
            {/*            style={styles.optionsImg}*/}
            {/*            source={require('../../../assets/images/notify.png')}*/}
            {/*            resizeMode="cover"*/}
            {/*        />*/}
            {/*        <Text style={[appStyle.homeHeading1, appStyle.ml10]}>Notification</Text>*/}
            {/*    </View>*/}
            {/*    <View style={appStyle.dFlexJE}>*/}
            {/*        <Switch*/}
            {/*            trackColor={{false: "#ececec", true: "#6EB1FF"}}*/}
            {/*            thumbColor={isEnabled ? "#E0E0E0" : "#656965"}*/}
            {/*            ios_backgroundColor="#E0E0E0"*/}
            {/*            onValueChange={toggleSwitch}*/}
            {/*            value={isEnabled}*/}
            {/*            style={{transform: [{scaleX: 1.3}, {scaleY: 1.3}]}}*/}
            {/*        />*/}
            {/*    </View>*/}
            {/*</View>*/}
            <View style={appStyle.bottomBorder}></View>

            <TouchableOpacity style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20]}
                              onPress={() => navigation.navigate('BlockedUsers', {userData})}

            >
                <View style={[appStyle.dFlexJS]}>
                    <Image
                        style={styles.optionsImg}
                        source={require('../../../assets/images/block.png')}
                        resizeMode="cover"
                    />
                    <Text style={[appStyle.homeHeading1, appStyle.ml10]}>Blocked users</Text>
                </View>
                <View style={appStyle.dFlexJE}>
                    <Image
                        style={{width: 30, height: 33}}
                        source={require('../../../assets/images/chevron-left.png')}
                        resizeMode="cover"
                    />
                </View>
            </TouchableOpacity>
            <View style={appStyle.bottomBorder}></View>

            <TouchableOpacity style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20]}
                              onPress={() => navigation.navigate('PrivacyPolicy', {userData})}

            >
                <View style={[appStyle.dFlexJS]}>
                    <Image
                        style={styles.optionsImg}
                        source={require('../../../assets/images/privacy.png')}
                        resizeMode="cover"
                    />
                    <Text style={[appStyle.homeHeading1, appStyle.ml10]}>Privacy Policy</Text>
                </View>
                <View style={appStyle.dFlexJE}>
                    <Image
                        style={{width: 30, height: 33}}
                        source={require('../../../assets/images/chevron-left.png')}
                        resizeMode="cover"
                    />
                </View>
            </TouchableOpacity>
            <View style={appStyle.bottomBorder}></View>

            <TouchableOpacity style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20]}
                              onPress={() => navigation.navigate('HelpCenter', {userData})}

            >
                <View style={[appStyle.dFlexJS]}>
                    <Image
                        style={styles.optionsImg}
                        source={require('../../../assets/images/help.png')}
                        resizeMode="cover"
                    />
                    <Text style={[appStyle.homeHeading1, appStyle.ml10]}>Help</Text>
                </View>
                <View style={appStyle.dFlexJE}>
                    <Image
                        style={{width: 30, height: 33}}
                        source={require('../../../assets/images/chevron-left.png')}
                        resizeMode="cover"
                    />
                </View>
            </TouchableOpacity>
            <View style={appStyle.bottomBorder}></View>

            <View style={styles.deleteAccountContainer}>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={openDeleteAccountModal}
                    style={styles.deleteAccountButton}
                >
                    <Image
                        style={styles.trashIcon}
                        source={require('../../../assets/images/delete.png')}
                        resizeMode="cover"
                    />
                    <Text style={styles.deleteAccountText}>Delete <Text
                        style={styles.underlinedText}>Account</Text></Text>
                </TouchableOpacity>
            </View>

            <DeleteAccountModal
                isVisible={isDeleteAccountModal}
                closeModal={closeDeleteAccountModal}
                onDeleteAccount={handleDeleteAccount}
            />

            <ConfirmUserLogoutModal
                isVisible={isUserLogoutModal}
                closeModal={closeConfirmLogoutModal}
            />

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
    borderView: {
        borderColor: '#D2D2D2',
        borderRadius: 10,
        borderWidth: 1
    },
    userName: {
        color: '#000000',
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 2
    },
    optionsHeading: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '600',
        marginLeft: 20
    },
    optionsImg: {
        width: 50,
        height: 50
    },
    deleteAccountContainer: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        bottom: 30,
        paddingVertical: 10,
    },
    deleteAccountButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteAccountText: {
        color: '#666',
        fontSize: 14,
        marginLeft: 5,
    },
    underlinedText: {
        color: '#FF3B30',
        textDecorationLine: 'underline',
    },
    trashIcon: {
        width: 16,
        height: 16,
        tintColor: '#666',
    }
});
export default ProfileSidebar;
