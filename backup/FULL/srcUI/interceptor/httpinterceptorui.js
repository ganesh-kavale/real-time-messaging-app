
// import axios from "axios";

// const httpInterceptorUI = axios.create({
//     baseURL: "http://localhost:8080"
// });

// // REQUEST INTERCEPTOR
// httpInterceptorUI.interceptors.request.use(
//     (config) => {

//         const token = localStorage.getItem("token");

//         if (token) {
//             config.headers = config.headers || {};

//             config.headers["Authorization"] = `Bearer ${token}`;
//         }

//         return config;
//     },
//     (error) => {
//         return Promise.reject(error);
//     }
// );

// export default httpInterceptorUI;
