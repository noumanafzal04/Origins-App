import axios from "axios";
import {BASE_URL} from "../../../config";

export const joinEvent = async (event_id, userInfo,setSendJoinedRequest) => {

    const formData = new FormData();
    formData.append('event_id', event_id);

    axios
        .post(
            `${BASE_URL}/eventParticipants/joinEvent`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'multipart/form-data',
                },
            },
        )
        .then(async res => {
            if (res.status === 200) {
                console.log("Event Joined Successfully...");
                console.log(res.data);
                setTimeout(() => {
                    setSendJoinedRequest(true);
                }, 500);
            }
        })
        .catch(error => {
            if (error.response && (error.response.status === 401)) {
                console.log(error.response)
            } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                if (error.response.data && error.response.data.errors) {
                    const responseResult = error.response.data.errors;
                    const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                    console.log("errorMessages 1 ")
                    console.log(errorMessages)
                    // openErrorModal(errorMessages.join('\n'));
                } else {
                    console.log("errorMessages 2 ")
                    console.log(errorMessages)
                    // openErrorModal(error.response.data.message);
                }
            } else {
                console.log("Something went wrong please try again.!")
                // openErrorModal('Something went wrong please try again.!');
            }
        });

};
