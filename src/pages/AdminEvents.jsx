
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  ImagePlus,
  Video,
  Trash2,
  Pencil,
  X,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import {
  getAdminEvents,
  uploadEventMedia,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../utils/eventApi";

const emptyForm = {
  title: "",
  description: "",
  date: "",
  time: "",
  location: "",
  cover: null,
  photos: [],
  videos: [],
  isPublished: false,
};

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const coverRef = useRef(null);
  const photosRef = useRef(null);
  const videosRef = useRef(null);

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Events load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function openNewForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(event) {
    setEditingId(event._id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      date: event.date || "",
      time: event.time || "",
      location: event.location || "",
      cover: event.cover || null,
      photos: event.photos || [],
      videos: event.videos || [],
      isPublished: Boolean(event.isPublished),
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function updateField(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Upload cover, photos and videos
  async function uploadFiles(files, type) {
    const selected = Array.from(files || []);

    if (!selected.length) return;

    const isCover = type === "cover";

    if (isCover && selected.length > 1) {
      setError("Ek hi cover poster select karein.");
      return;
    }

    const validFiles = selected.filter((file) => {
      if (type === "cover" || type === "photos") {
        return file.type.startsWith("image/");
      }

      return file.type.startsWith("video/");
    });

    if (validFiles.length !== selected.length) {
      setError(
        type === "videos"
          ? "Videos section mein sirf video files select karein."
          : "Poster/photos section mein sirf image files select karein."
      );
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      if (isCover) {
        const media = await uploadEventMedia(validFiles[0]);

        setForm((previous) => ({
          ...previous,
          cover: media,
        }));
      } else {
        for (const file of validFiles) {
          const media = await uploadEventMedia(file);

          setForm((previous) => ({
            ...previous,
            [type]: [...previous[type], media],
          }));
        }
      }

      setMessage("Media successfully upload ho gaya.");
    } catch (err) {
      setError(err.message || "Media upload failed.");
    } finally {
      setUploading(false);

      if (coverRef.current) coverRef.current.value = "";
      if (photosRef.current) photosRef.current.value = "";
      if (videosRef.current) videosRef.current.value = "";
    }
  }

  function removeMedia(type, index = null) {
    setForm((previous) => {
      if (type === "cover") {
        return {
          ...previous,
          cover: null,
        };
      }

      return {
        ...previous,
        [type]: previous[type].filter((_, i) => i !== index),
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Event title zaroori hai.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
      };

      if (editingId) {
        await updateEvent(editingId, payload);
        setMessage("Event successfully update ho gaya.");
      } else {
        await createEvent(payload);
        setMessage("Event successfully create ho gaya.");
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);

      await loadEvents();
    } catch (err) {
      setError(err.message || "Event save nahi ho saka.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(event) {
    try {
      setError("");

      await updateEvent(event._id, {
        ...event,
        isPublished: !event.isPublished,
      });

      await loadEvents();
    } catch (err) {
      setError(err.message || "Publish status update nahi hua.");
    }
  }

  async function handleDelete(event) {
    const confirmed = window.confirm(
      `"${event.title}" event delete karna chahte hain?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteEvent(event._id);

      setEvents((previous) =>
        previous.filter((item) => item._id !== event._id)
      );

      setMessage("Event delete ho gaya.");
    } catch (err) {
      setError(err.message || "Event delete nahi ho saka.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">
            Events Management
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Ward ke events aur programmes manage karein.
          </p>
        </div>

        <button
          onClick={openNewForm}
          className="flex items-center justify-center gap-2 bg-[#FF6D29] text-white px-5 py-3 rounded-xl font-bold text-sm hover:bg-[#e95c1c]"
        >
          <Plus size={18} />
          Add New Event
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {message && !showForm && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-sm">
          {message}
        </div>
      )}

      {/* Event Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#EAE6E2] rounded-2xl p-5 md:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">
              {editingId ? "Edit Event" : "Create New Event"}
            </h2>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setError("");
                setMessage("");
              }}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* Basic Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-bold block mb-2">
                Event Title *
              </label>

              <input
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Event ka naam"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#FF6D29]"
              />
            </div>

            <div>
              <label className="text-sm font-bold block mb-2">
                Event Date
              </label>

              <input
                type="date"
                value={form.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#FF6D29]"
              />
            </div>

            <div>
              <label className="text-sm font-bold block mb-2">
                Event Time
              </label>

              <input
                type="time"
                value={form.time}
                onChange={(e) => updateField("time", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#FF6D29]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-bold block mb-2">
                Location
              </label>

              <input
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Event location"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#FF6D29]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-bold block mb-2">
                Description
              </label>

              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Event ke baare mein likhein..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#FF6D29] resize-y"
              />
            </div>
          </div>

          {/* Media Upload */}
          <div className="border-t border-gray-100 pt-5 space-y-5">
            <h3 className="font-extrabold">Event Media</h3>

            {/* Cover */}
            <div>
              <label className="text-sm font-bold block mb-2">
                Cover Poster
              </label>

              {form.cover ? (
                <div className="relative w-full max-w-xs">
                  <img
                    src={form.cover.url}
                    alt="Event cover"
                    className="w-full h-48 object-cover rounded-xl border"
                  />

                  <button
                    type="button"
                    onClick={() => removeMedia("cover")}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverRef.current?.click()}
                  disabled={uploading}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-6 w-full max-w-xs flex flex-col items-center gap-2 text-gray-500 hover:border-[#FF6D29] disabled:opacity-50"
                >
                  <ImagePlus size={25} />
                  <span className="text-sm font-semibold">
                    Upload Cover Poster
                  </span>
                </button>
              )}

              <input
                ref={coverRef}
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => uploadFiles(e.target.files, "cover")}
              />
            </div>

            {/* Photos */}
            <div>
              <label className="text-sm font-bold block mb-2">
                Event Photos ({form.photos.length})
              </label>

              <button
                type="button"
                onClick={() => photosRef.current?.click()}
                disabled={uploading}
                className="border border-dashed border-gray-300 rounded-xl px-5 py-4 flex items-center gap-2 text-sm font-semibold text-gray-600 hover:border-[#FF6D29] disabled:opacity-50"
              >
                <ImagePlus size={19} />
                Add Photos
              </button>

              <input
                ref={photosRef}
                hidden
                multiple
                type="file"
                accept="image/*"
                onChange={(e) => uploadFiles(e.target.files, "photos")}
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-4">
                {form.photos.map((photo, index) => (
                  <div
                    key={photo.publicId || index}
                    className="relative"
                  >
                    <img
                      src={photo.url}
                      alt="Event"
                      className="w-full h-28 object-cover rounded-xl"
                    />

                    <button
                      type="button"
                      onClick={() => removeMedia("photos", index)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1.5 rounded-lg"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Videos */}
            <div>
              <label className="text-sm font-bold block mb-2">
                Event Videos ({form.videos.length})
              </label>

              <button
                type="button"
                onClick={() => videosRef.current?.click()}
                disabled={uploading}
                className="border border-dashed border-gray-300 rounded-xl px-5 py-4 flex items-center gap-2 text-sm font-semibold text-gray-600 hover:border-[#FF6D29] disabled:opacity-50"
              >
                <Video size={19} />
                Add Videos
              </button>

              <input
                ref={videosRef}
                hidden
                multiple
                type="file"
                accept="video/*"
                onChange={(e) => uploadFiles(e.target.files, "videos")}
              />

              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                {form.videos.map((video, index) => (
                  <div
                    key={video.publicId || index}
                    className="relative border rounded-xl p-2"
                  >
                    <video
                      src={video.url}
                      controls
                      className="w-full h-36 rounded-lg bg-black"
                    />

                    <button
                      type="button"
                      onClick={() => removeMedia("videos", index)}
                      className="absolute top-3 right-3 bg-red-600 text-white p-1.5 rounded-lg"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upload Status */}
          {uploading && (
            <div className="flex items-center gap-2 text-sm text-[#FF6D29] font-semibold">
              <Loader2 size={18} className="animate-spin" />
              Media upload ho raha hai...
            </div>
          )}

          {message && (
            <p className="text-sm text-green-700">{message}</p>
          )}

          {/* Publish */}
          <label className="flex items-center gap-3 bg-orange-50 p-4 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                updateField("isPublished", e.target.checked)
              }
              className="w-4 h-4 accent-[#FF6D29]"
            />

            <span className="text-sm font-bold">
              Publish this event on public website
            </span>
          </label>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 bg-[#FF6D29] text-white rounded-xl py-3 font-bold disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Event"
                  : "Save Event"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-3 rounded-xl border border-gray-200 font-bold text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Events List */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {loading ? (
          <div className="sm:col-span-2 xl:col-span-3 bg-white rounded-2xl p-10 text-center text-gray-500">
            <Loader2 className="animate-spin mx-auto mb-3" />
            Events load ho rahe hain...
          </div>
        ) : events.length === 0 ? (
          <div className="sm:col-span-2 xl:col-span-3 bg-white rounded-2xl p-10 text-center border border-gray-100">
            <CalendarDays
              size={35}
              className="mx-auto text-gray-300"
            />

            <h3 className="font-bold mt-3">No Events Yet</h3>

            <p className="text-sm text-gray-400 mt-1">
              Add New Event par click karke pehla event banayein.
            </p>
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event._id}
              className="bg-white border border-[#EAE6E2] rounded-2xl overflow-hidden"
            >
              {event.cover?.url ? (
                <img
                  src={event.cover.url}
                  alt={event.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-[#F5F3F1] flex items-center justify-center">
                  <CalendarDays
                    size={40}
                    className="text-gray-300"
                  />
                </div>
              )}

              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-lg">
                    {event.title}
                  </h3>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                      event.isPublished
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {event.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                {event.description && (
                  <p className="text-sm text-gray-500 mt-2 line-clamp-3">
                    {event.description}
                  </p>
                )}

                <div className="space-y-2 mt-4 text-xs text-gray-500">
                  {event.date && (
                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      {event.date}
                    </p>
                  )}

                  {event.time && (
                    <p className="flex items-center gap-2">
                      <Clock size={15} />
                      {event.time}
                    </p>
                  )}

                  {event.location && (
                    <p className="flex items-center gap-2">
                      <MapPin size={15} />
                      {event.location}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-5">
                  <button
                    onClick={() => openEditForm(event)}
                    className="flex items-center justify-center gap-1.5 bg-orange-50 text-[#D85A20] rounded-lg py-2.5 text-xs font-bold"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() => togglePublish(event)}
                    className="flex items-center justify-center gap-1.5 bg-gray-100 text-gray-700 rounded-lg py-2.5 text-xs font-bold"
                  >
                    {event.isPublished ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}

                    {event.isPublished ? "Hide" : "Publish"}
                  </button>

                  <button
                    onClick={() => handleDelete(event)}
                    className="flex items-center justify-center gap-1.5 bg-red-50 text-red-600 rounded-lg py-2.5 text-xs font-bold"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
