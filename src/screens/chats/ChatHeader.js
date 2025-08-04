import React, {useState} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyle from "../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../config";
import {useFocusEffect} from "@react-navigation/native";
import navigationService from "../../navigation/NavigationService";

const ChatHeader = ({navigation, userId, userInfo}) => {

    const [userData, setUserData] = useState([]);

    useFocusEffect(
        React.useCallback(() => {
            userProfile();
        }, [userId])
    );

    const userProfile = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/getUserProfile/${userId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    // console.log(result.data)
                    setUserData(result.data[0]);
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };

    return (
        <View style={[appStyle.dFlex, appStyle.alignItemCenter, appStyle.px20, appStyle.ps15
            , {
                paddingTop: Platform.OS === 'ios' ? 55 : 15,
                backgroundColor:  '#ffffff'
            }
        ]}>
            <TouchableOpacity
                activeOpacity={1}
                onPress={() => navigation.goBack()}

                // onPress={() => navigation.navigate('Index')}
            >
                <Image
                    source={require('../../assets/images/back.png')}
                    resizeMode="cover"
                    style={styles.back}
                />
            </TouchableOpacity>
            <View>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => navigationService.navigate('ConnectionProfile', {
                        userId,
                        userInfo
                    })}
                >
                    <Image
                        style={appStyle.userHW45}
                        source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                        resizeMode="cover"
                    />
                </TouchableOpacity>{/**/}
            </View>
            <View style={{display: 'flex', marginLeft: 10}}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => navigationService.navigate('ConnectionProfile', {
                        userId,
                        userInfo
                    })}
                >
                    <Text style={[appStyle.label, appStyle.mb5]}>{userData.name}</Text>
                </TouchableOpacity>
                {/*<Text style={appStyle.paraText}>Active Now</Text>*/}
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
        width: 35,
        height: 35,
        borderRadius: 50

    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
});

export default ChatHeader;
