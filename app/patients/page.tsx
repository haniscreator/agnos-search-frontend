"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Patient = {
  id?: string;
  patient_hn?: string;
  national_id?: string;
  passport_id?: string;
  first_name_en?: string;
  last_name_en?: string;
  date_of_birth?: string;
  phone_number?: string;
  email?: string;
};

export default function PatientsPage() {
  const router = useRouter();

  // --- states ---
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // search filters
  const [nationalId, setNationalId] = useState("");
  const [passportId, setPassportId] = useState("");
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");

  // create patient
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [newHN, setNewHN] = useState("");
  const [newNationalId, setNewNationalId] = useState("");
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // --- load all on mount ---
  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadPatients(opts?: { isSearch?: boolean }) {
    const isSearch = opts?.isSearch ?? false;

    if (isSearch) setSearching(true);
    else setLoading(true);

    setError(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const body: any = {
        limit: 100,
        offset: 0,
      };

      // apply filters only if set
      if (nationalId.trim() !== "") body.national_id = nationalId.trim();
      if (passportId.trim() !== "") body.passport_id = passportId.trim();
      if (name.trim() !== "") body.first_name = name.trim();
      if (lastName.trim() !== "") body.last_name = lastName.trim();
      if (dob.trim() !== "") body.date_of_birth = dob.trim();

      const res = await fetch("/api/patients/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to fetch patients");
        setPatients([]);
        return;
      }

      // 🔥 Normalize backend fields (ID, PatientHN, FirstNameEN, etc.)
      const normalized: Patient[] = (data.results || []).map((p: any) => ({
        id: p.id ?? p.ID,
        patient_hn: p.patient_hn ?? p.PatientHN,
        national_id: p.national_id ?? p.NationalID,
        passport_id: p.passport_id ?? p.PassportID,
        first_name_en: p.first_name_en ?? p.FirstNameEN,
        last_name_en: p.last_name_en ?? p.LastNameEN,
        date_of_birth: p.date_of_birth ?? p.DateOfBirth,
        phone_number: p.phone_number ?? p.PhoneNumber,
        email: p.email ?? p.Email,
      }));

      setPatients(normalized);
    } catch (e) {
      console.error(e);
      setError("Network error");
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    loadPatients({ isSearch: true });
  }

  // --- create patient ---
  async function handleCreatePatient(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const body: any = {
        patient_hn: newHN || undefined,
        national_id: newNationalId || undefined,
        first_name_en: newFirstName || undefined,
        last_name_en: newLastName || undefined,
        date_of_birth: newDob || undefined,
        phone_number: newPhone || undefined,
        email: newEmail || undefined,
      };

      const res = await fetch("/api/patients/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setCreateError(data.error || "Failed to create patient");
        return;
      }

      // After create, reload list so it reflects filters and new record
      await loadPatients();

      // reset form
      setNewHN("");
      setNewNationalId("");
      setNewFirstName("");
      setNewLastName("");
      setNewDob("");
      setNewPhone("");
      setNewEmail("");
    } catch (err) {
      console.error(err);
      setCreateError("Network error");
    } finally {
      setCreating(false);
    }
  }

  // ---- logout ----
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("hospital_id");
    router.push("/login");
  }

  return (
    <div className="max-w-6xl mx-auto mt-6 px-4 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Patients</h1>
        <button
          onClick={logout}
          className="text-red-600 border border-red-300 px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      {/* --- Create patient --- */}
      <form
        onSubmit={handleCreatePatient}
        className="bg-white p-4 rounded-xl shadow mb-8 space-y-3"
      >
        <h2 className="font-medium text-slate-900 text-sm">New patient</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="HN"
            value={newHN}
            onChange={(e) => setNewHN(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="National ID"
            value={newNationalId}
            onChange={(e) => setNewNationalId(e.target.value)}
            required
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="First name (EN)"
            value={newFirstName}
            onChange={(e) => setNewFirstName(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Last name (EN)"
            value={newLastName}
            onChange={(e) => setNewLastName(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            type="date"
            value={newDob}
            onChange={(e) => setNewDob(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Phone"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
        </div>

        {createError && <p className="text-red-600 text-xs">{createError}</p>}

        <button
          type="submit"
          disabled={creating}
          className="bg-emerald-600 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
        >
          {creating ? "Creating..." : "Create patient"}
        </button>
      </form>

      {/* --- Search patients --- */}
      <form
        onSubmit={handleSearch}
        className="bg-white p-4 rounded-xl shadow mb-6 space-y-3"
      >
        <h2 className="font-medium text-sm text-slate-900">Search patients</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="National ID"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Passport ID"
            value={passportId}
            onChange={(e) => setPassportId(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="First name (EN)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Last name (EN)"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <input
            className="border px-3 py-2 rounded text-sm text-slate-900 placeholder:text-slate-400"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={searching}
            className="bg-slate-900 text-white px-4 py-2 rounded text-sm disabled:opacity-60"
          >
            {searching ? "Searching..." : "Search"}
          </button>

          <button
            type="button"
            onClick={() => {
              setNationalId("");
              setPassportId("");
              setName("");
              setLastName("");
              setDob("");
              loadPatients();
            }}
            className="text-sm text-slate-700"
          >
            Clear & load all
          </button>

          <span className="text-xs text-slate-500">
            Showing {patients.length} patient(s)
          </span>
        </div>
      </form>

      {/* --- Results --- */}
      {loading ? (
        <p className="text-slate-700">Loading...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : patients.length === 0 ? (
        <p className="text-slate-700">No patients found</p>
      ) : (
        <div className="overflow-auto border rounded-xl bg-white shadow">
          <table className="min-w-full text-sm text-slate-800">
            <thead className="bg-slate-100 text-slate-900">
              <tr>
                <th className="px-3 py-2 border">HN</th>
                <th className="px-3 py-2 border">National ID</th>
                <th className="px-3 py-2 border">First Name</th>
                <th className="px-3 py-2 border">Last Name</th>
                <th className="px-3 py-2 border">DOB</th>
                <th className="px-3 py-2 border">Phone</th>
                <th className="px-3 py-2 border">Email</th>
              </tr>
            </thead>

            <tbody>
              {patients.map((p, idx) => (
                <tr key={p.id ?? idx} className="border-t">
                  <td className="px-3 py-2">{p.patient_hn}</td>
                  <td className="px-3 py-2">{p.national_id}</td>
                  <td className="px-3 py-2">{p.first_name_en}</td>
                  <td className="px-3 py-2">{p.last_name_en}</td>
                  <td className="px-3 py-2">{p.date_of_birth}</td>
                  <td className="px-3 py-2">{p.phone_number}</td>
                  <td className="px-3 py-2">{p.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
