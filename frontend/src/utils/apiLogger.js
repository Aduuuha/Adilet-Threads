// src/utils/apiLogger.js
export const logApiCall = (method, url, data = null, response = null) => {
  if (process.env.NODE_ENV === "development") {
    console.group(`🌐 API ${method.toUpperCase()} ${url}`);
    if (data) console.log("📤 Request:", data);
    if (response) console.log("📥 Response:", response.data);
    console.groupEnd();
  }
};
