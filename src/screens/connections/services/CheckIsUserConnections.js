import {BASE_URL} from "../../../config";

export const CheckIsUserConnections = async (userInfo,setCheckIsUserConnections,openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/connection/getConnections`, {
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
                setCheckIsUserConnections(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong please try again.!');
    }
};
