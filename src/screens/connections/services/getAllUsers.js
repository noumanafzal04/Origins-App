import {BASE_URL} from "../../../config";


export const getAllUsers = async (userInfo,setAllUsers,openErrorModal) => {

    try {
        const response = await fetch(BASE_URL + `/user/getAll`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                console.log(result.data)
                // usePostStore.getState().setPosts(result.data);
                setAllUsers(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong please try again.!');
    }
};
