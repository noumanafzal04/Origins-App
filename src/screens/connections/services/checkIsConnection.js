import {BASE_URL} from "../../../config";

export const checkIsConnectionFunc = async (userInfo,setCheckIsConnection,user_id,openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/connection/getConnectionRequestByUser/${user_id}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                // console.log("check is connection data")
                // console.log(result.data)
                // usePostStore.getState().setPosts(result.data);
                setCheckIsConnection(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong please try again.!');
    }
};
