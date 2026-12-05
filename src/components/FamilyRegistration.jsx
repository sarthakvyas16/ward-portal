
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  User,
  Phone,
  CalendarDays,
  CheckCircle2,
  ArrowRight,
  Cake,
} from "lucide-react";

const calculateAge = (dob) => {
  if (!dob) return "";

  const birthDate = new Date(`${dob}T00:00:00`);
  const today = new Date();

  if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
    return "";
  }

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

export default function FamilyRegistration() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    gender: "",
    dob: "",
    consent: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const age = calculateAge(form.dob);
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const BASE_URL = (
        import.meta.env.VITE_API_URL ||
        "https://ward-portal-zu84.onrender.com"
      ).replace(/\/+$/, "");

      const response = await fetch(
        `${BASE_URL}/api/family-registration`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const responseText = await response.text();

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Server ne JSON ke bajay HTML bheja. API URL: ${BASE_URL}/api/family-registration/admin`
  );
}

if (!response.ok || !data.success) {
  throw new Error(data.message || `Server Error: ${response.status}`);
}

      setMessage("आपका पंजीकरण अनुरोध सफलतापूर्वक जमा हो गया है।");

      setForm({
        name: "",
        mobile: "",
        gender: "",
        dob: "",
        consent: false,
      });
    } catch (err) {
      setError(
        err.message || "कुछ समस्या हुई। कृपया दोबारा प्रयास करें।"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="family-registration"
      className="relative overflow-hidden px-5 py-20 md:px-12 lg:px-20"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF6D29]/5 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-12 text-center">
          <div className="mb-4 flex items-center justify-center gap-2 text-[#FF6D29]">
            <Users size={19} />
            <span className="text-xs font-bold tracking-[3px]">
              FAMILY REGISTRATION
            </span>
          </div>

          <h2 className="text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
            भाजपा परिवार से <span className="text-[#FF6D29]">जुड़ें।</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#BABABA] md:text-base">
            भाजपा परिवार से जुड़ने के लिए अपना विवरण भरें।
            हमारी टीम आपके अनुरोध के संबंध में आपसे संपर्क कर सकती है।
          </p>
        </div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl rounded-3xl border border-[#FF6D29]/20 bg-[#211d20] p-6 shadow-[0_0_35px_rgba(255,109,41,0.07)] sm:p-9"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-white">
                पूरा नाम
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF6D29]"
                />

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="अपना पूरा नाम लिखें"
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#161316] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#777] focus:border-[#FF6D29]"
                />
              </div>
            </div>

            {/* Mobile */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-white">
                मोबाइल नंबर
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF6D29]"
                />

                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.mobile}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  placeholder="10 अंकों का मोबाइल नंबर"
                  maxLength={10}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#161316] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#777] focus:border-[#FF6D29]"
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-white">
                लिंग (Gender)
              </label>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "Male", label: "पुरुष" },
                  { value: "Female", label: "महिला" },
                  { value: "Other", label: "अन्य" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      setForm({ ...form, gender: item.value })
                    }
                    className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-all ${
                      form.gender === item.value
                        ? "border-[#FF6D29] bg-[#FF6D29]/10 text-[#FF6D29]"
                        : "border-white/10 bg-[#161316] text-[#BABABA] hover:border-[#FF6D29]/50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <input type="text" value={form.gender} required tabIndex={-1} className="pointer-events-none absolute h-px w-px opacity-0" />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-white">
                जन्मतिथि (Date of Birth)
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#FF6D29]"
                />

                <input
                  type="date"
                  value={form.dob}
                  max={today}
                  required
                  onChange={(e) =>
                    setForm({ ...form, dob: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#161316] py-4 pl-12 pr-4 text-sm text-white outline-none transition [color-scheme:dark] focus:border-[#FF6D29]"
                />
              </div>

              {/* Automatic Age */}
              {form.dob && age !== "" && age >= 1 && age <= 120 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-center gap-3 rounded-xl border border-[#FF6D29]/20 bg-[#FF6D29]/10 p-4"
                >
                  <Cake size={20} className="text-[#FF6D29]" />

                  <div>
                    <p className="text-xs text-[#BABABA]">
                      आपकी गणना की गई आयु
                    </p>
                    <p className="text-lg font-bold text-[#FF6D29]">
                      {age} वर्ष
                    </p>
                  </div>

                  <CheckCircle2
                    size={19}
                    className="ml-auto text-green-400"
                  />
                </motion.div>
              )}

              {form.dob && (age === "" || age < 1 || age > 120) && (
                <p className="mt-2 text-xs text-red-400">
                  कृपया सही जन्मतिथि दर्ज करें। आयु 1 से 120 वर्ष के बीच होनी चाहिए।
                </p>
              )}
            </div>

            {/* Consent */}
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#161316] p-4">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) =>
                  setForm({ ...form, consent: e.target.checked })
                }
                required
                className="mt-1 h-4 w-4 accent-[#FF6D29]"
              />

              <span className="text-xs leading-6 text-[#BABABA]">
                मैं अपनी इच्छा से अपना नाम, मोबाइल नंबर, लिंग और आयु
                जमा कर रहा/रही हूँ। मुझे जानकारी है कि मेरी जन्मतिथि
                से आयु की गणना की जाएगी और इस अनुरोध के संबंध में
                मुझसे संपर्क किया जा सकता है।
              </span>
            </label>

            {/* Success */}
            {message && (
              <div className="flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                <CheckCircle2 size={20} className="shrink-0" />
                {message}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading ||
                !form.gender ||
                !form.dob ||
                age === "" ||
                age < 1 ||
                age > 120
              }
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#FF6D29] px-6 py-4 font-bold text-[#161316] transition-all duration-300 hover:bg-[#F6D2BD] hover:shadow-[0_0_25px_rgba(255,109,41,0.25)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting..." : "परिवार से जुड़ें"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
