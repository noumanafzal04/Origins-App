import React from "react";
import {
     FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Linking
} from 'react-native';
import appStyle from "../styles/StyleSheet";
const PrivacyPolicy = ({navigation,route}) => {

    const {userData} = route.params;

    return (
        <View style={styles.container}>
            <View style={[appStyle.dFlexJB,appStyle.marginTopIosForBackBtn,{paddingHorizontal: 15, paddingVertical: 20, backgroundColor: "#FFFFFF"}]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('ProfileSidebar',{userData})}
                    >
                        <Image
                            source={require('../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={[appStyle.pageHeading1]}>Privacy Policy</Text>
                </View>
            </View>
            <ScrollView>
                <View style={{padding: 20}}>
                    <View style={{marginBottom: 20}}>
                    <Text style={styles.privacyPolicyHeading}>Privacy Policy</Text>
                        <Text style={styles.privacyPolicyParagraphText}>
                            This privacy notice for Origin Project, LLC (doing business as Origins) (<Text style={{fontWeight: 'bold'}}>"Origins,"</Text> <Text style={{fontWeight: 'bold'}}>"we,"</Text> <Text style={{fontWeight: 'bold'}}>"us,"</Text> or <Text style={{fontWeight: 'bold'}}>"our"</Text>), describes how and why we might collect, store, use, and/or share (<Text style={{fontWeight: 'bold'}}>"process"</Text>) your information when you use our services (<Text style={{fontWeight: 'bold'}}>"Services"</Text>), such as when you:
                        </Text>
                        
                        <View style={{marginLeft: 10, marginTop: 10, marginBottom: 10}}>
                            <View style={{flexDirection: 'row', marginBottom: 8}}>
                                <Text style={styles.bulletPoint}>•</Text>
                                <Text style={[styles.privacyPolicyParagraphText, {flex: 1, marginLeft: 5}]}>Visit our website at <Text style={{color: '#0066cc'}} onPress={() => Linking.openURL('http://www.origins-app.com')}>http://www.origins-app.com</Text>, or any website of ours that links to this privacy notice</Text>
                            </View>
                            <View style={{flexDirection: 'row', marginBottom: 8}}>
                                <Text style={styles.bulletPoint}>•</Text>
                                <Text style={[styles.privacyPolicyParagraphText, {flex: 1, marginLeft: 5}]}>Download and use our mobile application (Origins), or any other application of ours that links to this privacy notice</Text>
                            </View>
                            <View style={{flexDirection: 'row', marginBottom: 8}}>
                                <Text style={styles.bulletPoint}>•</Text>
                                <Text style={[styles.privacyPolicyParagraphText, {flex: 1, marginLeft: 5}]}>Engage with us in other related ways, including any sales, marketing, or events</Text>
                            </View>
                        </View>
                        
                        <Text style={[styles.privacyPolicyParagraphText]}>
                            <Text style={{fontWeight: 'bold', color: '#000000'}}>Questions or concerns?</Text> Reading this privacy notice will help you understand your privacy rights and choices. If you do not agree with our policies and practices, please do not use our Services. If you still have any questions or concerns, please contact us at <Text style={{color: '#0066cc'}} onPress={() => Linking.openURL('mailto:info@origins-app.com')}>info@origins-app.com</Text>.
                        </Text>
                    </View>
                     <View style={{marginBottom: 15, marginTop: 15}}>
                     <Text style={[styles.privacyPolicyText, styles.privacyPolicyHeading]}>What Information Do We Collect?</Text>
                            <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', color: '#000000', marginTop: 15}]}>Personal information you disclose to us</Text>
                            <Text style={styles.privacyPolicyParagraphText}>
                                <Text style={{fontWeight: 'bold', fontStyle: 'italic'}}>In Short: </Text>
                                <Text style={{fontStyle: 'italic'}}>We collect personal information that you provide to us.</Text>
                            </Text>
                            <Text style={[styles.privacyPolicyParagraphText, {marginTop: 8}]}>
                                We collect personal information that you voluntarily provide to us when you register on the Services, express an interest in obtaining information about us or our products and Services, when you participate in activities on the Services, or otherwise when you contact us.
                            </Text>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', color: '#000000', marginTop: 15}]}>Personal Information Provided by You.</Text>
                            <Text style={styles.privacyPolicyParagraphText}>
                                The personal information that we collect depends on the context of your interactions with us and the Services, the choices you make, and the products and features you use. The personal information we collect may include the following:
                            </Text>
                            
                            <View style={{marginLeft: 15, marginTop: 8, marginBottom: 8}}>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>names</Text>
                                </View>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>address</Text>
                                </View>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>email addresses</Text>
                                </View>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>usernames</Text>
                                </View>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>passwords</Text>
                                </View>
                            </View>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', color: '#000000', marginTop: 15}]}>Sensitive Information.</Text>
                            <Text style={styles.privacyPolicyParagraphText}>
                                When necessary, with your consent or as otherwise permitted by applicable law, we process the following categories of sensitive information:
                            </Text>
                            
                            <View style={{marginLeft: 15, marginTop: 8, marginBottom: 8}}>
                                <View style={{flexDirection: 'row', marginBottom: 4}}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>information revealing race or ethnic origin</Text>
                                </View>
                            </View>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', color: '#000000', marginTop: 15}]}>Application Data.</Text>
                            <Text style={styles.privacyPolicyParagraphText}>
                                If you use our application(s), we also may collect the following information if you choose to provide us with access or permission:
                            </Text>
                            
                            <View style={{marginLeft: 15, marginTop: 8, marginBottom: 8}}>
                                <View style={{marginBottom: 8}}>
                                    <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', fontStyle: 'italic'}]}>Geolocation Information.</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>
                                        We may request access or permission to track location-based information from your mobile device, either continuously or while you are using our mobile application(s), to provide certain location-based services. If you wish to change our access or permissions, you may do so in your device's settings.
                                    </Text>
                                </View>
                                
                                <View style={{marginBottom: 8}}>
                                    <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', fontStyle: 'italic'}]}>Mobile Device Access.</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>
                                        We may request access or permission to certain features from your mobile device, including your mobile device's camera, contacts, and other features. If you wish to change our access or permissions, you may do so in your device's settings.
                                    </Text>
                                </View>
                                
                                <View style={{marginBottom: 8}}>
                                    <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', fontStyle: 'italic'}]}>Push Notifications.</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {marginLeft: 5}]}>
                                        We may request to send you push notifications regarding your account or certain features of the application(s). If you wish to opt out from receiving these types of communications, you may turn them off in your device's settings.
                                    </Text>
                                </View>
                            </View>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {marginTop: 8}]}>
                                This information is primarily needed to maintain the security and operation of our application(s), for troubleshooting, and for our internal analytics and reporting purposes.
                            </Text>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {marginTop: 8}]}>
                                All personal information that you provide to us must be true, complete, and accurate, and you must notify us of any changes to such personal information.
                            </Text>
                        </View>

                        <View style={{marginTop: 15}}>
                            <Text style={[styles.privacyPolicyText, styles.privacyPolicyHeading]}>How Do We Use Your Information</Text>
                            
                            <Text style={styles.privacyPolicyParagraphText}>
                                <Text style={{fontWeight: 'bold', fontStyle: 'italic'}}>In Short: </Text>
                                <Text style={{fontStyle: 'italic'}}>We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law. We may also process your information for other purposes with your consent.</Text>
                            </Text>
                            
                            <Text style={[styles.privacyPolicyParagraphText, {fontWeight: 'bold', marginTop: 15, marginBottom: 10}]}>
                                We process your personal information for a variety of reasons, depending on how you interact with our Services, including:
                            </Text>
                            
                            <View style={{marginLeft: 15}}>
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To facilitate account creation and authentication and otherwise manage user accounts. </Text>
                                        We may process your information so you can create and log in to your account, as well as keep your account in working order.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To deliver and facilitate delivery of services to the user. </Text>
                                        We may process your information to provide you with the requested service.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To respond to user inquiries/offer support to users. </Text>
                                        We may process your information to respond to your inquiries and solve any potential issues you might have with the requested service.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To send administrative information to you. </Text>
                                        We may process your information to send you details about our products and services, changes to our terms and policies, and other similar information.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To enable user-to-user communications. </Text>
                                        We may process your information if you choose to use any of our offerings that allow for communication with another user.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To request feedback. </Text>
                                        We may process your information when necessary to request feedback and to contact you about your use of our Services.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To protect our Services. </Text>
                                        We may process your information as part of our efforts to keep our Services safe and secure, including fraud monitoring and prevention.
                                    </Text>
                                </View>
                                
                                <View style={{flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start'}}>
                                    <Text style={{fontSize: 16, color: "#686868", marginRight: 5}}>•</Text>
                                    <Text style={[styles.privacyPolicyParagraphText, {flex: 1}]}>
                                        <Text style={{fontWeight: 'bold'}}>To save or protect an individual's vital interest. </Text>
                                        We may process your information when necessary to save or protect an individual's vital interest, such as to prevent harm.
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <View style={{marginTop: 20, marginBottom: 20}}>
                            <Text style={[styles.privacyPolicyText, styles.privacyPolicyHeading]}>Contact Us</Text>
                            <Text style={[styles.privacyPolicyParagraphText, {marginBottom: 10}]}>
                                If you have questions or comments about this notice, you may email us at <Text style={{color: '#0066cc'}} onPress={() => Linking.openURL('mailto:info@origins-app.com')}>info@origins-app.com</Text> or by post to:
                            </Text>
                            <Text style={styles.privacyPolicyParagraphText}>
                                Origin Project, LLC{'\n'}
                                __________{'\n'}
                                Seattle, WA{'\n'}
                                United States
                            </Text>
                        </View>
                </View>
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

    privacyPolicyText: {
        fontWeight: "400"
    },
    privacyPolicyHeading: {
        fontSize: 18,
        color: "#000000",
        marginBottom: 10,
        fontWeight: "bold"
    },
    privacyPolicyParagraphText: {
        fontSize: 14,
        color: "#686868",
        lineHeight: 20
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
});

export default PrivacyPolicy;
