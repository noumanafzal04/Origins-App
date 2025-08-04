import React, {useState} from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    Animated,
    View, LayoutAnimation
} from 'react-native';
import appStyle from "../styles/StyleSheet";

const Accordion = ({title, children, expanded, toggleExpand}) => {
    const [animation] = useState(new Animated.Value(expanded ? 1 : 0));

    React.useEffect(() => {
        Animated.timing(animation, {
            toValue: expanded ? 1 : 0,
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [expanded]);

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={toggleExpand} style={styles.header}>
                <Text style={[styles.headerText, {
                    maxWidth: "90%",
                    fontWeight: "500",
                    color: expanded ? "#6EB1FF" : "#383838"
                }]}>{title}</Text>
                <Image style={{
                    width: 25, height: 25, transform: [
                        {
                            rotate: expanded ? "0deg" : "180deg"
                        }
                    ]
                }} resizeMode={"contain"} source={require("../assets/images/angle-arrow-up.png")}/>
            </TouchableOpacity>
            {expanded && (
                <Animated.View style={styles.body}>
                    {children}
                </Animated.View>
            )}
        </View>
    );
};
const HelpCenter = ({navigation, route}) => {
    const [search, setSearch] = useState("")
    const [expandedIndex, setExpandedIndex] = useState(null);

    const {userData} = route.params;

    const accordianData = [
        {
            title: "What is Origins?",
            description: "Origins is a community building app designed to bring people together anywhere in the world. It is a place to find connections with others who share a similar story, whether that be their cultural or ethnic background and/or their city of residence."
        },
        {
            title: "What is the difference between my Place of Origin and my City of Residence?",
            description: "Your City of Residence is where you currently live or anywhere you call home. Your City of Residence will not change when you travel somewhere new. Your Place of Origin is anywhere in the world you are connected to either from your heritage (where your family comes from) or your culture. Your Place of Origin can also be the same as your City of Residence if you are not tied to a particular heritage or culture."
        },
        {
            title: "My family comes from a certain country, but I don’t know what city. What should I do?",
            description: "You’ll need to enter a specific city; the app does not allow you to input a country for Place of Origin. For example: enter Taipei, Taiwan vs. Taiwan, or Dublin, Ireland vs. Ireland. Our suggestion is to choose a capital or main city within that country. You’ll still be able to see other users whose Place of Origin is in the same country as you."
        },
        {
            title: "I come from a diverse background. How many places can I enter for my Place of Origin?",
            description: "At this time, you may enter up to two Places of Origin.."
        },
        {
            title: "How do I report a bug?",
            description: "If you’re having technical issues, please let us know. Please email us at info@origins-app.com."
        },
        {
            title: "What are the plans for future development of Origins?",
            description: "We are constantly working to improve this app and user experiences. We have plans to add new features and improve the existing features, as well as make the app available in more languages."
        }
    ]

    const toggleExpand = (index) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    const filteredData = accordianData.filter(item => {
        const searchLower = search.toLowerCase();
        return (
            item.title.toLowerCase().includes(searchLower) ||
            item.description.toLowerCase().includes(searchLower)
        );
    });

    return (
        <View style={{flex: 1, backgroundColor: '#ffffff'}}>
            <View
                style={[appStyle.dFlexJB, appStyle.marginTopIosForBackBtn, {padding: 15, backgroundColor: "#ffffff"}]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('ProfileSidebar', {userData})}
                    >
                        <Image
                            source={require('../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Help Center</Text>
                </View>
            </View>


            <ScrollView contentContainerStyle={{flexGrow: 1, padding: 0, margin: 0}}>
                {/* Red bordered View with flex: 1 */}
                <View style={{flex: 1, padding: 20, backgroundColor: "#f8f8f8"}}>
                    <View style={[styles.helpCenterHeader]}>
                        <Text style={[styles.helpCenterText, {
                            color: "white",
                            fontSize: 34,
                            fontWeight: "bold"
                        }]}>Hi,</Text>
                        <Text style={[styles.helpCenterText, {color: "#FFFFFFB2", fontSize: 26}]}>How can we
                            help?</Text>
                        <Text style={[styles.helpCenterText, {
                            color: "#FFFFFFB2",
                            fontSize: 18,
                            marginBottom: 15
                        }]}>info@origins-app.com</Text>
                        <View style={styles.helpCenterHeaderSearchbar}>
                            <Image style={{width: 22, height: 22}} resizeMode="contain"
                                   source={require("../assets/images/search-icon-black.png")}/>
                            <TextInput placeholder="Search" style={{flexGrow: 1, marginLeft: 8, height: 50}}
                                       value={search}
                                       onChangeText={(text) => setSearch(text)} placeholderTextColor="#8c8a8a"/>
                        </View>
                    </View>

                    <View style={{marginTop: 30, flex: 1}}>
                        <Text style={[styles.helpCenterAccordianHeading, {fontWeight: "600"}]}>Frequently Asked
                            Questions</Text>

                        {
                            filteredData.length > 0 ? (
                                filteredData.map((item, index) => (
                                    <Accordion
                                        key={index}
                                        title={item.title}
                                        expanded={expandedIndex === index}
                                        toggleExpand={() => toggleExpand(index)}
                                    >
                                        <Text>{item.description}</Text>
                                    </Accordion>
                                ))
                            ) : (
                                <View>
                                    <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                                        <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No result
                                            found</Text>
                                    </View>
                                </View>
                            )
                        }
                    </View>
                </View>
            </ScrollView>

        </View>
    )
}

const styles = StyleSheet.create({

    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },

    helpCenterHeader: {
        backgroundColor: "#6EB1FF",
        padding: 20,
        borderRadius: 15,

    },
    helpCenterHeaderSearchbar: {
        backgroundColor: "white",
        color: "black",
        fontSize: 12,
        // paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 10,
        flexDirection: "row",
        alignItems: "center",
    },

    helpCenterText: {
        // fontStyle: "italic",
        fontWeight: "400"
    },

    helpCenterAccordianHeading: {
        fontSize: 20,
        color: "#000000",
        fontWeight: "400",
        // fontStyle: "italic",
        marginBottom: 20,
    },

    container: {
        flex: 1,
        // paddingTop: 10,
        // paddingBottom: 100,
        backgroundColor: '#fff',

        marginBottom: 20,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#6EB1FF80',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15
    },
    headerText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    body: {
        paddingHorizontal: 15,
        paddingBottom: 15
    }
})
export default HelpCenter;
