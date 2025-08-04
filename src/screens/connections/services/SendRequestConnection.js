import axios from "axios";
import {BASE_URL} from "../../../config";

export const handleSendConnectionRequest = async (receiver_id, userInfo,setRequestSend) => {

    console.log(userInfo)
    const formData = new FormData();
    formData.append('receiver_id', receiver_id);

    axios
        .post(
            `${BASE_URL}/connection/store`,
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
                console.log("Connection Sent Successfully...");
                console.log(res.data);
                setTimeout(() => {
                    setRequestSend(true);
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
