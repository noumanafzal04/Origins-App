import React, {useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    View,
    Image,
    Text,
    TouchableWithoutFeedback,
    TextInput
} from 'react-native';
import appStyle from "../styles/StyleSheet";

const FilterByLocationModal = ({ isVisible, closeModal ,setFilterBy}) => {
    const [filterActiveTab, setFilterActiveTab] = useState('both');

    const handleTabPress = async (tab) => {
        setFilterActiveTab(tab);
        // console.log(tab)
        setFilterBy(tab);
    };

    const tabStyles = (tab) => {
        return {
            backgroundColor: filterActiveTab === tab ? '#6EB1FF' : '#F7F7F7',
            borderColor: filterActiveTab === tab ? '#6EB1FF' : '#898989',
            width:'31%',
            paddingHorizontal:5,
            paddingVertical:10,
            borderWidth: 1,
            borderRadius: 10,
        };
    };
    const textStyles = (tab) => {
        return {
            color: filterActiveTab === tab ? '#fff' : '#898989',
            fontSize: 16,
            fontWeight: '400',
            textAlign: 'center'
        };
    };


    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onBackdropPress={closeModal}
                style={[styles.modalOpen2]}
            >
                <View style={styles.centeredView}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    <View style={[styles.modalView]}>
                        <View style={styles.borderView}>

                        </View>
                        <Text style={[appStyle.pageHeading1,appStyle.textCenter]}>Filter by Location</Text>

                        <View style={[appStyle.dFlex, appStyle.ps20]}>
                            <TouchableOpacity
                                onPress={() => handleTabPress('origins')}
                                style={tabStyles('origins')}
                            >

                                <Text style={textStyles('origins')}>Origins</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => handleTabPress('residence')}
                                style={[tabStyles('residence'),{marginHorizontal:10}]}
                            >
                                <Text style={textStyles('residence')}>Residence</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => handleTabPress('both')}
                                style={tabStyles('both')}
                            >

                                <Text style={textStyles('both')}>Both</Text>
                            </TouchableOpacity>
                        </View>

                        {/*{filterActiveTab === 'origins' && (*/}
                        {/*    <View style={[appStyle.dFlex, appStyle.ps10]}>*/}
                        {/*        <TouchableOpacity*/}
                        {/*            activeOpacity={1}*/}
                        {/*            onPress={() => handleTabPress('mcLean')}*/}
                        {/*            style={tabStyles('mcLean')}*/}
                        {/*        >*/}

                        {/*            <Text style={textStyles('mcLean')}>McLean</Text>*/}
                        {/*        </TouchableOpacity>*/}

                        {/*        <TouchableOpacity*/}
                        {/*            activeOpacity={1}*/}
                        {/*            onPress={() => handleTabPress('cletaburgh')}*/}
                        {/*            style={[tabStyles('cletaburgh'),{marginHorizontal:10}]}*/}
                        {/*        >*/}
                        {/*            <Text style={textStyles('cletaburgh')}>Cletaburgh</Text>*/}
                        {/*        </TouchableOpacity>*/}

                        {/*        <TouchableOpacity*/}
                        {/*            onPress={() => handleTabPress('both')}*/}
                        {/*            style={tabStyles('both')}*/}
                        {/*        >*/}

                        {/*            <Text style={textStyles('both')}>Both</Text>*/}
                        {/*        </TouchableOpacity>*/}
                        {/*    </View>*/}
                        {/*)}*/}

                        {/*{filterActiveTab === 'residence' && (*/}
                        {/*    <View style={[appStyle.dFlex, appStyle.ps10]}>*/}
                        {/*        <TouchableOpacity*/}
                        {/*            activeOpacity={1}*/}
                        {/*            onPress={() => handleTabPress('residence1')}*/}
                        {/*            style={tabStyles('residence1')}*/}
                        {/*        >*/}

                        {/*            <Text style={textStyles('residence1')}>Residence1</Text>*/}
                        {/*        </TouchableOpacity>*/}

                        {/*        <TouchableOpacity*/}
                        {/*            activeOpacity={1}*/}
                        {/*            onPress={() => handleTabPress('residence2')}*/}
                        {/*            style={[tabStyles('residence2'),{marginHorizontal:10}]}*/}
                        {/*        >*/}
                        {/*            <Text style={textStyles('residence2')}>Residence2</Text>*/}
                        {/*        </TouchableOpacity>*/}

                        {/*        <TouchableOpacity*/}
                        {/*            activeOpacity={1}*/}
                        {/*            onPress={() => handleTabPress('both')}*/}
                        {/*            style={tabStyles('both')}*/}
                        {/*        >*/}

                        {/*            <Text style={textStyles('both')}>Both</Text>*/}
                        {/*        </TouchableOpacity>*/}
                        {/*    </View>*/}
                        {/*)}*/}

                        <View style={styles.cancelButtonView}>
                            <TouchableOpacity  activeOpacity={1} style={styles.cancelButton} onPress={closeModal}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    modalOpen2:{

    },
    centeredView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)', // semi-transparent overlay
    },
    modalView: {
        position:'absolute',
        bottom:0,
        width:'100%',
        alignItems:'center',
        backgroundColor: '#fff',
        paddingHorizontal:20,
        paddingVertical: 5,
        borderTopRightRadius:20,
        borderTopLeftRadius:20,
    },
    borderView:{
        marginVertical:15,
        backgroundColor:'#D5D5D5',
        borderRadius:5,
        paddingHorizontal:40,
        paddingVertical:4,
    },
    cancelButtonView:{
        width:'100%',
        paddingVertical:20,
    },
    cancelButton:{
        backgroundColor: '#E9F4FF',
        paddingVertical:20,
        borderRadius:10,
        borderWidth:1,
        borderColor:'#6EB1FF',
    },
    cancelButtonText:{
        color:'#1B4080',
        fontSize:17,
        fontWeight:'600',
        textAlign:'center'
    }
});

export default FilterByLocationModal;
