import React, {useContext, useEffect, useState} from 'react';
import {
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import {useFooterTabStore} from "../../../store/FooterTabsStore";
import {AuthContext} from "../../../context/AuthContext";
import {useNavigationState, useRoute} from "@react-navigation/native";
import CreatePostForumEventModal from "../../../components/CreatePostForumEventModal";
import NavigationService from "../../../navigation/NavigationService";

const HomeScreenFooter = ({navigation}) => {
    const {activeTab, setActiveTab} = useFooterTabStore();
    const [isPostForumEventModal, setIsPostForumEventModal] = useState(false);
    const {userInfo} = useContext(AuthContext);

    const route = useRoute();
    const navigationState = useNavigationState(state => state);

    useEffect(() => {
        const currentRouteName = navigationState.routes[navigationState.index].name;
        setActiveTabBasedOnRoute(currentRouteName);
    }, [navigationState]);

    const setActiveTabBasedOnRoute = (routeName) => {
        switch (routeName) {
            case 'HomeIndex':
                setActiveTab('Home');
                break;
            case 'Index':
                setActiveTab('Chat');
                break;
            case 'SavedData':
                setActiveTab('Saved');
                break;
            case 'Connections':
                setActiveTab('Connection');
                break;
            default:
                setActiveTab('Home');
        }
    };

    const openPostForumEventModal = () => {
        setIsPostForumEventModal(true);
    }
    const closePostForumEventModal = () => {
        setIsPostForumEventModal(false);
    }

    const footerTabMapping = {
        Home: {
            active: require('../../../assets/images/home-c.png'),
            inactive: require('../../../assets/images/home.png'),
        },
        Chat: {
            active: require('../../../assets/images/message2.png'),
            inactive: require('../../../assets/images/chat.png'),
        },
        CreatePost: {
            active: require('../../../assets/images/post-icon.png'),
            inactive: require('../../../assets/images/post-icon.png'),
        },
        Saved: {
            active: require('../../../assets/images/saved-c.png'),
            inactive: require('../../../assets/images/saved.png'),
        },
        Connection: {
            active: require('../../../assets/images/connection-active.png'),
            inactive: require('../../../assets/images/connection.png'),
        }
    };

    return (
        <View
            style={[appStyle.homeFooter, appStyle.footer, {}]}>
            <ImageBackground
                style={[appStyle.dFlex, appStyle.JustifyContentAround, {
                    width: "100%",
                    height: 85,
                    paddingVertical: 20
                }]}
                source={require("../../../assets/images/footer/footer-bg.png")}
                resizeMode="stretch"
            >
                <Tab
                    tabName="Home"
                    imageSource={footerTabMapping.Home[activeTab === 'Home' ? 'active' : 'inactive']}
                    onPress={() => {
                        setActiveTab('Home')
                        navigation.navigate('HomeIndex');
                        // changeNavigation('HomeIndex')
                    }}
                    isActive={activeTab === 'Home'}
                    imageStyle={styles.homeImage}
                />
                <Tab
                    tabName="Chat"
                    imageSource={footerTabMapping.Chat[activeTab === 'Chat' ? 'active' : 'inactive']}
                    onPress={() => {
                        setActiveTab('Chat')
                        navigation.navigate('Index');
                        // changeNavigation('Index')
                    }}
                    isActive={activeTab === 'Chat'}
                    imageStyle={styles.chatImage}
                />
                <View style={{position: 'relative'}}>
                    <Tab
                        // tabName="post"
                        imageSource={footerTabMapping.CreatePost[activeTab === 'CreatePost' ? 'active' : 'inactive']}
                        // onPress={() => {
                        //     setActiveTab('CreatePost')
                        //     navigation.navigate('Index');
                        //     // changeNavigation('Index')
                        // }}

                        onPress={openPostForumEventModal}

                        isActive={activeTab === 'CreatePost'}
                        imageStyle={styles.CreatePost}
                        activeOpacity={1}
                    />
                </View>
                <Tab
                    tabName="Saved"
                    imageSource={footerTabMapping.Saved[activeTab === 'Saved' ? 'active' : 'inactive']}
                    onPress={() => {
                        setActiveTab('Saved')
                        navigation.navigate('SavedData');
                    }}
                    isActive={activeTab === 'Saved'}
                    imageStyle={styles.savedImage}
                />
                <Tab
                    tabName="Connections"
                    imageSource={footerTabMapping.Connection[activeTab === 'Connection' ? 'active' : 'inactive']}
                    onPress={() => {
                        setActiveTab('Connection')
                        NavigationService.navigate('Connections', {userID: userInfo.user.id})                        // changeNavigation('Connections')
                    }}
                    isActive={activeTab === 'Connection'}
                    imageStyle={styles.connectionImage}
                />
            </ImageBackground>

            <CreatePostForumEventModal
                navigation={navigation}
                isVisible={isPostForumEventModal}
                closeModal={closePostForumEventModal}
            />
        </View>
    );
};

const Tab = ({tabName, imageSource, onPress, isActive, imageStyle}) => (
    <View>
        <TouchableOpacity style={[styles.centerView]} onPress={onPress}>
            <Image source={imageSource} style={[imageStyle]} resizeMode="contain"/>
            <Text style={isActive ? styles.iconActiveText : styles.iconText}>{tabName}</Text>
        </TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },

    homeImage: {
        width: 30,
        height: 30,
        marginBottom: 3
    },
    chatImage: {
        width: 30,
        height: 30,
        marginBottom: 3
    },
    CreatePost: {
        width: 60,
        height: 60,
        position: 'absolute',
        top: -55,
        left: -14,
    },
    savedImage: {
        width: 28,
        height: 30,
        marginBottom: 3
    },
    connectionImage: {
        width: 45,
        height: 30,
        marginBottom: 4,
        marginRight: 1
    },

    icon2: {
        width: 35,
        height: 20,
        marginBottom: 5
    },
    iconText: {
        color: '#666666',
        fontWeight: '400',
        fontSize: 11
    },
    iconActiveText: {
        color: '#6EB1FF',
        fontWeight: '400',
        fontSize: 11
    },
    centerView: {
        justifyContent: 'center',
        alignItems: 'center',
    },


});

export default HomeScreenFooter;
