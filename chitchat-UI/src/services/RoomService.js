import { httpClient } from "../config/AxiosHelper";

export const createRoomApi = async (groupDetail) => {
  const respone = await httpClient.post(`/api/v1/groups`, groupDetail, {
    headers: {
        "Content-Type": "application/json",
    },
  });
  return respone.data;
};

export const joinChatApi = async (groupDetails) => {
    const response = await httpClient.post(`/api/v1/groups/join-team`, groupDetails, {
    headers: {
        "Content-Type": "application/json",
    },
  });
  // const response = await httpClient.post(`/api/v1/groups/${groupDetails}`);
  return response.data;
};

// export const joinChatApi = async (groupDetails) => {
//     const response = await httpClient.post(`/auth/login`, groupDetails, {
//     headers: {
//         "Content-Type": "application/json",
//     },
//   });
//   // const response = await httpClient.post(`/api/v1/groups/${groupDetails}`);
//   return response.data;
// };

export const getMessagess = async (groupId, size = 50, page = 0, token) => {

  console.log("Group ID:", groupId);
  console.log("JWT Token:", token);
  console.log("Token exists:", !!token);

  
        const token1 = localStorage.getItem("accessToken");

      console.log("token1token1 ui token1 token---> " +  token1);



  const response = await httpClient.get(
    `/api/v1/groups/${groupId}/messages`,
    {
      params: { size, page },
      headers: {
        Authorization: `Bearer ${token1}`,
      },
    }
  );

  console.log("Messages response:", response.data);

  return response.data;
};


export const getTeamMembers = async (groupId, token) => {
  console.log("getTeamMembersgetTeamMembers messages:", token);

  // console.log("Fetching team members for groupId:", groupId, "with token:", token);
  const response = await httpClient.get(
    `/api/v1/groups/${groupId}/team-members`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  console.log("Team Members:", response.data);
  return response.data;
};
