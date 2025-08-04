import React from 'react';
import {
    Alert,
    Animated,
    StyleSheet,
    TouchableOpacity,
    View,
    Text,
    LogBox,
    Image // Import Image component from react-native
} from 'react-native';
import { CurvedBottomBar } from 'react-native-curved-bottom-bar';
import FilterIndex from "../../filterHome/FilterIndex";
import HomeIndex from "../../home/HomeIndex";

LogBox.ignoreAllLogs();

export default function HomeScreenFooter({ navigation }) {
    const renderTabBar = ({ routeName, selectedTab }) => {
        // Define the images for each tab
        const images = {
            Home: require('../../../assets/images/home.png'),
            Chat: require('../../../assets/images/chat.png'),
            Saved: require('../../../assets/images/saved.png'),
            Connection: require('../../../assets/images/connection.png')
        };

        const handleTabPress = (routeName) => {
            navigation.navigate(routeName);
        };

        return (
            <TouchableOpacity
                onPress={() => handleTabPress(routeName)}
                style={styles.tabbarItem}
            >
                <View style={styles.tabbarItemContent}>
                    <Image
                        source={images[routeName]}
                        style={[
                            styles.tabbarItemImage,
                            routeName === selectedTab ? styles.activeTab : null
                        ]}
                    />
                    <Text style={styles.tabbarItemText}>{routeName}</Text>
                </View>
            </TouchableOpacity>
        );
    };
    return (
        <CurvedBottomBar.Navigator
            type="DOWN"
            style={styles.bottomBar}
            shadowStyle={styles.shawdow}
            height={30}
            circleWidth={30}
            bgColor="white"
            initialRouteName="Home"
            borderTopLeftRight
            renderCircle={({ selectedTab, navigate }) => (
                <Animated.View style={styles.btnCircleUp}>
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => Alert.alert('Click Action')}
                    >
                        <Image
                            source={require('../../../assets/images/play-icon.png')}
                            style={styles.circleIcon}
                        />
                    </TouchableOpacity>
                </Animated.View>
            )}
            tabBar={renderTabBar}
        >
            <CurvedBottomBar.Screen
                name="Home"
                position="LEFT"
                component={() => ''}
            />
            <CurvedBottomBar.Screen
                name="Chat"
                component={() => ''}
                position="RIGHT"
            />
            <CurvedBottomBar.Screen
                name="Saved"
                component={() => ''}
                position="LEFT"
            />
            <CurvedBottomBar.Screen
                name="Connection"
                component={() => ''}
                position="RIGHT"
            />
        </CurvedBottomBar.Navigator>
    );
}

const styles = StyleSheet.create({
    tabbarItem: {
        paddingTop:30,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabbarItemContent: {
        alignItems: 'center',
    },
    tabbarItemText: {
        marginTop: 5,
        color: 'gray',
        fontSize: 12,
    },
    tabbarItemImage: {
        width: 25,
        height: 25,
    },
    shawdow: {

        // shadowColor: '#DDDDDD',
        // shadowOffset: {
        //     width: 0,
        //     height: 0,
        // },
        // shadowOpacity: 1,
        // shadowRadius: 5,
    },
    activeTab: {
        tintColor: 'black', // Change the color when tab is active
    },
    button: {
        flex: 1,
        justifyContent: 'center',
    },
    bottomBar: {
        // height:100
    },
    btnCircleUp: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#E8E8E8',
        bottom: 40,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 1,
    },
    circleIcon: {
        width: 25,
        height: 25,
        // tintColor: 'gray',
    },
    screen1: {
        // flex: 1,
        backgroundColor: '#BFEFFF',
    },
    screen2: {
        flex: 1,
        backgroundColor: '#FFEBCD',
    },
    screen3: {
        flex: 1,
        backgroundColor: 'yellow', // Change to your desired color
    },
    screen4: {
        flex: 1,
        backgroundColor: 'green', // Change to your desired color
    },
});
