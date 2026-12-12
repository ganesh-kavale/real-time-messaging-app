
import axios from "axios";

export const baseURL = "http://localhost:8017";

export const httpClient = axios.create({
    baseURL: baseURL,
});

// JWT Authorization Interceptor
httpClient.interceptors.request.use(
    (config) => {

      console.log("Httppp ui interceptor called");
        // Skip JWT for login API
        // if (config.url?.includes("/api/v2")) {
        //     return config;
        // }

        const token = localStorage.getItem("accessToken");

      console.log("Httppp ui interceptor token---> " +  token);


        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
