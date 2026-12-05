
const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const API_URL = `${BASE_URL}/api/events`;
const MEDIA_URL = `${BASE_URL}/api/event-media`;

// Get admin token
function getToken() {
  const token = localStorage.getItem("admin_token");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  return token;
}

// Handle API responses
async function handleResponse(response) {
  const text = await response.text();

  let result;

  try {
    result = JSON.parse(text);
  } catch {
    console.error("API returned HTML/non-JSON:", {
      url: response.url,
      status: response.status,
      response: text.slice(0, 500),
    });

    throw new Error(
      `API JSON nahi mila. URL: ${response.url} | Status: ${response.status}`
    );
  }

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("admin_token");
    throw new Error("Admin session expired. Please login again.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Request failed");
  }

  return result;
}

// Public: Get published events
export async function getPublicEvents() {
  const response = await fetch(API_URL);
  const result = await handleResponse(response);

  return result.events;
}

// Admin: Get all events
export async function getAdminEvents() {
  const response = await fetch(`${API_URL}/admin`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const result = await handleResponse(response);
  return result.events;
}

// Upload event photo/video to Cloudinary
export async function uploadEventMedia(file) {
  const token = getToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${MEDIA_URL}/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const result = await handleResponse(response);
  return result.media;
}

// Create event
export async function createEvent(data) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const result = await handleResponse(response);
  return result.event;
}

// Update event
export async function updateEvent(id, data) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const result = await handleResponse(response);
  return result.event;
}

// Delete event
export async function deleteEvent(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return handleResponse(response);
}

// Delete event media from Cloudinary
export async function deleteEventMedia(publicId, resourceType) {
  const response = await fetch(`${MEDIA_URL}/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ publicId, resourceType }),
  });

  return handleResponse(response);
}
