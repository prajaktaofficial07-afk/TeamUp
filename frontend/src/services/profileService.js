import { API_BASE_URL } from "../config";
const API_URL = `${API_BASE_URL}/api/profile`;

export const saveProfile = async (profileData) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No authorization token found. Please log in again.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to save profile.");
  }

  return data;
};

export const getProfile = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No authorization token found. Please log in again.");
  }

  const response = await fetch(API_URL, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load profile.");
  }

  return data;
};
