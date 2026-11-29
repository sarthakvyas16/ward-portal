
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  MessageSquare,
  Send,
  User,
  Phone,
  Paperclip,
  X,
  Mic,
  Square,
  Play,
  Trash2,
} from "lucide-react";

export default function ComplaintForm() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    category: "",
    address: "",
    description: "",
  });

  const [files, setFiles] = useState([]);
  const [voiceFile, setVoiceFile] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [voicePreview, setVoicePreview] = useState("");

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [applicationNumber, setApplicationNumber] = useState("");
  const [error, setError] = useState(false);

  const MAX_FILES = 5;
  const IMAGE_LIMIT = 15 * 1024 * 1024;
  const MEDIA_LIMIT = 100 * 1024 * 1024;

  // Clean up recording resources
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      if (voicePreview) {
        URL.revokeObjectURL(voicePreview);
      }
    };
  }, [voicePreview]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Start voice recording
  const startRecording = async () => {
    setMessage("");
    setError(false);

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage("Voice recording is not supported in this browser.");
      setError(true);
      return;
    }

    if (files.length + (voiceFile ? 1 : 0) >= MAX_FILES) {
      setMessage("Maximum 5 attachments allowed, including voice recording.");
      setError(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        if (blob.size > 0) {
          const audioFile = new File(
            [blob],
            `voice-complaint-${Date.now()}.webm`,
            { type: blob.type }
          );

          setVoiceFile(audioFile);

          const previewUrl = URL.createObjectURL(blob);
          setVoicePreview(previewUrl);
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      recorder.start();
      setRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setMessage(
        err.name === "NotAllowedError"
          ? "Microphone permission denied. Please allow microphone access."
          : "Unable to start recording. Please try again."
      );
      setError(true);
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (
      recorderRef.current &&
      recorderRef.current.state !== "inactive"
    ) {
      recorderRef.current.stop();
    }

    setRecording(false);
  };

  // Format recording time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Remove voice recording
  const removeVoiceRecording = () => {
    if (voicePreview) {
      URL.revokeObjectURL(voicePreview);
    }

    setVoicePreview("");
    setVoiceFile(null);
    setRecordingTime(0);
    setMessage("");
    setError(false);
  };

  // File selection and validation
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    setMessage("");
    setError(false);

    const remainingSlots = MAX_FILES - files.length - (voiceFile ? 1 : 0);

    if (remainingSlots <= 0) {
      setMessage("Maximum 5 attachments allowed, including voice recording.");
      setError(true);
      e.target.value = "";
      return;
    }

    const acceptedFiles = [];
    let validationMessage = "";

    for (const file of selectedFiles) {
      if (files.length + (voiceFile ? 1 : 0) + acceptedFiles.length >= MAX_FILES) {
        validationMessage = "Maximum 5 attachments are allowed.";
        break;
      }

      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      const isAudio = file.type.startsWith("audio/");

      if (!isImage && !isVideo && !isAudio) {
        validationMessage = "Only image, video and audio files are allowed.";
        continue;
      }

      if (isImage && file.size > IMAGE_LIMIT) {
        validationMessage = `${file.name} exceeds the 15 MB image limit.`;
        continue;
      }

      if ((isVideo || isAudio) && file.size > MEDIA_LIMIT) {
        validationMessage = `${file.name} exceeds the 100 MB limit.`;
        continue;
      }

      const alreadyExists = files.some(
        (existing) => existing.name === file.name && existing.size === file.size
      );

      const duplicateInSelection = acceptedFiles.some(
        (existing) => existing.name === file.name && existing.size === file.size
      );

      if (alreadyExists || duplicateInSelection) {
        validationMessage = `${file.name} is already selected.`;
        continue;
      }

      acceptedFiles.push(file);
    }

    if (acceptedFiles.length > 0) {
      setFiles((prev) => [...prev, ...acceptedFiles]);
    }

    if (validationMessage) {
      setMessage(validationMessage);
      setError(true);
    }

    e.target.value = "";
  };

  // Remove selected file
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setMessage("");
    setError(false);
  };

  // Convert file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Upload file to Cloudinary through backend
  const uploadFile = async (file, BASE_URL) => {
    const fileData = new FormData();
    fileData.append("file", file);

    const response = await fetch(`${BASE_URL}/api/complaint-media/upload`, {
      method: "POST",
      body: fileData,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || `Upload failed for ${file.name}`);
    }

    const media = data.media || data.file || data;

    if (!media.url) {
      throw new Error(`Upload URL missing for ${file.name}`);
    }

    return {
      url: media.url,
      publicId: media.publicId,
      resourceType: media.resourceType,
      format: media.format,
      originalName: media.originalName || file.name,
      size: media.size || file.size,
    };
  };

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (recording) {
      setMessage("Please stop the voice recording before submitting.");
      setError(true);
      return;
    }

    setLoading(true);
    setMessage("");
    setApplicationNumber("");
    setError(false);

    try {
      const BASE_URL = (
        import.meta.env.VITE_API_URL ||
        "https://ward-portal-zu84.onrender.com"
      ).replace(/\/+$/, "");

      // Combine selected files and voice recording
      const allFiles = voiceFile ? [...files, voiceFile] : files;
      let uploadedMedia = [];

      if (allFiles.length > 0) {
        setMessage(`Uploading ${allFiles.length} file(s)...`);

        for (const file of allFiles) {
          const uploaded = await uploadFile(file, BASE_URL);
          uploadedMedia.push(uploaded);
        }
      }

      setMessage("Submitting your complaint...");

      const response = await fetch(`${BASE_URL}/api/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          attachments: uploadedMedia,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Complaint submission failed.");
      }

      setApplicationNumber(data.applicationNumber);
      setMessage("Your complaint has been submitted successfully!");

      setForm({
        name: "",
        phone: "",
        category: "",
        address: "",
        description: "",
      });

      setFiles([]);

if (voicePreview) {
  URL.revokeObjectURL(voicePreview);
}

setVoicePreview("");
setVoiceFile(null);
setRecordingTime(0);

    } catch (err) {
      setError(true);
      setMessage(err.message || "Unable to submit complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full rounded-2xl border border-white/10 bg-[#161316] px-4 py-4 text-sm text-white outline-none transition placeholder:text-[#777] focus:border-[#FF6D29]";

  return (
    <section id="complaint" className="px-5 py-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-4 flex items-center gap-2 text-[#FF6D29]">
              <MessageSquare size={18} />
              <span className="text-xs font-bold tracking-[3px]">
                YOUR VOICE MATTERS
              </span>
            </div>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              समस्या
              <br />
              <span className="text-[#FF6D29">बताइए।.</span>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-8 text-[#BABABA] md:text-base">
              Aapke area ki samasya hamare liye important hai.
              Apni complaint register karein aur ward se judi
              problems ko hum tak pahunchayein.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6D29]/10 text-[#FF6D29]">
                  <MapPin size={21} />
                </div>
                <div>
                  <h3 className="font-bold">
                    Area Specific Issues / क्षेत्र से जुड़ी समस्याएँ
                  </h3>
                  <p className="mt-1 text-sm text-[#BABABA]">
                    Apne locality aur exact location ke saath problem share karein.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6D29]/10 text-[#FF6D29]">
                  <MessageSquare size={21} />
                </div>
                <div>
                  <h3 className="font-bold">
                    Direct Feedback / सीधे सुझाव एवं प्रतिक्रिया
                  </h3>
                  <p className="mt-1 text-sm text-[#BABABA]">
                    Apne ward ki civic problems aur suggestions humein batayein.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 overflow-hidden rounded-3xl border border-[#FF6D29]/20 bg-[#FF6D29]/5 p-6">
              <p className="text-sm leading-7 text-[#BABABA]">
                <span className="font-bold text-[#FF6D29]">सूचना:</span>{" "}
                शिकायत दर्ज करने, उसकी स्थिति जानने और सूचनाएँ प्राप्त करने की सुविधाएँ सक्रिय हैं।
              </p>
            </div>
          </motion.div>

          {/* Right Form */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-white/[0.08] bg-[#201c20] p-6 md:p-9"
          >
            <div className="mb-8">
              <h3 className="text-2xl font-extrabold">Complaint Form</h3>
              <p className="mt-2 text-sm text-[#BABABA]">
                Fill in the details below to report an issue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Name */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777]"
                  />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className={`${inputStyle} pl-11`}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777]"
                  />
                  <input
                    name="phone"
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="10-digit mobile number"
                    className={`${inputStyle} pl-11`}
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Issue Category
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={`${inputStyle} appearance-none`}
                >
                  <option value="" disabled>
                    Select issue category
                  </option>
                  <option value="cleaning">Safai & Garbage</option>
                  <option value="road">Road & Potholes</option>
                  <option value="drainage">Drainage Problem</option>
                  <option value="streetlight">Street Lights</option>
                  <option value="water">Water Supply</option>
                  <option value="parks">Parks & Greenery</option>
                  <option value="public">Public Facilities</option>
                  <option value="other">Other Issues</option>
                </select>
              </div>

              {/* Address */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Issue Location / Address
                </label>
                <div className="relative">
                  <MapPin
                    size={17}
                    className="absolute left-4 top-5 text-[#777]"
                  />
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows={2}
                    placeholder="Enter locality, street or landmark"
                    className={`${inputStyle} resize-none pl-11`}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Problem Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Describe your problem in detail..."
                  className={`${inputStyle} resize-none`}
                />
              </div>

              {/* Voice Complaint Recorder */}
              <div className="rounded-2xl border border-[#FF6D29]/30 bg-[#161316] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Mic size={18} className="text-[#FF6D29]" />
                  <h4 className="text-sm font-bold text-white">
                    Bolkar apni samasya batayein
                  </h4>
                </div>

                <p className="mb-4 text-xs leading-5 text-[#888]">
                  Aap chahein toh typing ke bajaye apni complaint awaaz mein record kar sakte hain.
                </p>

                {!voiceFile && !recording && (
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={loading || files.length >= MAX_FILES}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FF6D29]/40 bg-[#FF6D29]/10 px-4 py-3 text-sm font-bold text-[#FF6D29] transition hover:bg-[#FF6D29]/20 disabled:opacity-50"
                  >
                    <Mic size={18} />
                    Start Recording
                  </button>
                )}

                {recording && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-3 rounded-xl bg-red-500/10 py-4 text-red-400">
                      <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" />
                      <span className="font-mono text-lg font-bold">
                        Recording... {formatTime(recordingTime)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={stopRecording}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
                    >
                      <Square size={17} />
                      Stop Recording
                    </button>
                  </div>
                )}

                {voiceFile && !recording && (
                  <div className="space-y-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-green-400">
                        <Mic size={17} />
                        Voice recording ready
                      </div>

                      <button
                        type="button"
                        onClick={removeVoiceRecording}
                        disabled={loading}
                        className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                        title="Delete recording"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <audio
                      src={voicePreview}
                      controls
                      className="w-full"
                    />

                    <p className="text-xs text-[#888]">
                      Duration: {formatTime(recordingTime)} · {formatFileSize(voiceFile.size)}
                    </p>
                  </div>
                )}

                <p className="mt-3 text-center text-xs text-[#777]">
                  Voice recording counts as 1 attachment (maximum 5 attachments total).
                </p>
              </div>

              {/* Attachments */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#BABABA]">
                  Photos / Videos / Audio (Optional)
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#FF6D29]/40 bg-[#161316] p-6 text-center transition hover:border-[#FF6D29]">
                  <Paperclip size={24} className="text-[#FF6D29]" />

                  <span className="text-sm font-semibold text-white">
                    Click to select files
                  </span>

                  <span className="text-xs text-[#777]">
                    Images (15 MB max) · Video/Audio (100 MB max)
                  </span>

                  <span className="text-xs text-[#777]">
                    Maximum 5 files including voice recording
                  </span>

                  <input
                    type="file"
                    accept="image/*,video/*,audio/*"
                    multiple
                    onChange={handleFileChange}
                    disabled={loading || files.length + (voiceFile ? 1 : 0) >= MAX_FILES}
                    className="hidden"
                  />
                </label>

                {/* Selected Files */}
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={`${file.name}-${file.size}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#161316] p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm text-white">
                            {file.name}
                          </p>
                          <p className="mt-1 text-xs text-[#777]">
                            {file.type.startsWith("image/")
                              ? "Image"
                              : file.type.startsWith("video/")
                              ? "Video"
                              : "Audio"}{" "}
                            · {formatFileSize(file.size)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          disabled={loading}
                          className="shrink-0 rounded-lg p-2 text-[#FF6D29] transition hover:bg-[#FF6D29]/10 disabled:opacity-50"
                          aria-label={`Remove ${file.name}`}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}

                    <p className="text-xs text-[#777]">
                      {files.length + (voiceFile ? 1 : 0)} / {MAX_FILES} attachments selected
                    </p>
                  </div>
                )}
              </div>

              {/* Response Message */}
              {message && (
                <div
                  className={`rounded-2xl border p-4 text-sm ${
                    error
                      ? "border-red-500/30 bg-red-500/10 text-red-400"
                      : applicationNumber
                      ? "border-green-500/30 bg-green-500/10 text-green-400"
                      : "border-[#FF6D29]/30 bg-[#FF6D29]/10 text-[#FF6D29]"
                  }`}
                >
                  {message}

                  {applicationNumber && (
                    <div className="mt-3 border-t border-white/10 pt-3">
                      <p className="text-xs text-[#BABABA]">
                        Your Application Number
                      </p>
                      <p className="mt-1 text-lg font-extrabold tracking-wide text-white">
                        {applicationNumber}
                      </p>
                      <p className="mt-2 text-xs text-[#BABABA]">
                        Please save this number to track your complaint.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || recording}
                className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-[#FF6D29] px-6 py-4 font-bold text-[#161316] transition hover:bg-[#F6D2BD] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit Complaint"}
                {!loading && (
                  <Send
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                )}
              </button>

              <p className="text-center text-xs text-[#777]">
                {loading
                  ? message || "Please wait..."
                  : recording
                  ? "Recording in progress..."
                  : "Your complaint will be securely submitted."}
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
