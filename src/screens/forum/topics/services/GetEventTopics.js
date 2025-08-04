import {BASE_URL} from "../../../../config";


export const GetEventTopics = async (userInfo,forumID,setTopics,openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/topic/getTopicsByForum/${forumID}`, {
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
                setTopics(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Forums please try again.!');
    }
};
