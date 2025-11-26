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
  const [phoneFilter, setPhoneFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");

  // create patient
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // ✅ Pre-filled dummy values for *all* patient fields
  const [newHN, setNewHN] = useState("HN-DEMO-001");
  const [newNationalId, setNewNationalId] = useState("NID-123456789");
  const [newPassportId, setNewPassportId] = useState("PP-123456");

  const [newFirstNameTh, setNewFirstNameTh] = useState("สมชาย");
  const [newMiddleNameTh, setNewMiddleNameTh] = useState("");
  const [newLastNameTh, setNewLastNameTh] = useState("ใจดี");

  const [newFirstNameEn, setNewFirstNameEn] = useState("Somchai");
  const [newMiddleNameEn, setNewMiddleNameEn] = useState("");
  const [newLastNameEn, setNewLastNameEn] = useState("Jaidee");

  const [newDob, setNewDob] = useState("1990-01-01");
  const [newPhone, setNewPhone] = useState("0800000000");
  const [newEmail, setNewEmail] = useState("demo.user@example.com");
  const [newGender, setNewGender] = useState<"M" | "F" | "">("M");

  const [loggedHospitalId, setLoggedHospitalId] = useState<string | null>(null);

  // --- load all on mount ---
  useEffect(() => {
    // read hospital from localStorage (for display only, backend still uses JWT)
    const hid = localStorage.getItem("hospital_id");
    if (hid) setLoggedHospitalId(hid);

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
      if (name.trim() !== "") body.first_name = name.trim(); // ✅
      if (lastName.trim() !== "") body.last_name = lastName.trim(); // ✅
      if (dob.trim() !== "") body.date_of_birth = dob.trim();
      if (phoneFilter.trim() !== "") body.phone_number = phoneFilter.trim();
      if (emailFilter.trim() !== "") body.email = emailFilter.trim();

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
        passport_id: newPassportId || undefined,
        first_name_th: newFirstNameTh || undefined,
        middle_name_th: newMiddleNameTh || undefined,
        last_name_th: newLastNameTh || undefined,
        first_name_en: newFirstNameEn || undefined,
        middle_name_en: newMiddleNameEn || undefined,
        last_name_en: newLastNameEn || undefined,
        date_of_birth: newDob || undefined,
        phone_number: newPhone || undefined,
        email: newEmail || undefined,
        gender: newGender || undefined,
        // ✅ hospital_id is NOT sent here; backend takes it from JWT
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
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 pb-12 pt-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-3 py-1 text-xs font-medium text-slate-700">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Patient Management
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Patients
            </h1>
            {loggedHospitalId && (
              <p className="mt-1 text-xs text-slate-500">
                Hospital ID:&nbsp;
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px]">
                  {loggedHospitalId}
                </span>
              </p>
            )}
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-1.5 text-sm font-medium text-red-600 shadow-sm transition hover:border-red-300 hover:bg-red-50"
          >
            <span className="text-xs">⎋</span>
            <span>Logout</span>
          </button>
        </div>

        {/* Main content layout */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
          {/* Left: search + table */}
          <div className="space-y-6">
            {/* --- Search patients --- */}
            <form
              onSubmit={handleSearch}
              className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                    🔍
                  </span>
                  Search patients
                </h2>
                <span className="text-[11px] text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {patients.length}
                  </span>{" "}
                  patient(s)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="National ID"
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="Passport ID"
                  value={passportId}
                  onChange={(e) => setPassportId(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="First name (EN)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="Last name (EN)"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="Phone"
                  value={phoneFilter}
                  onChange={(e) => setPhoneFilter(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="Email"
                  value={emailFilter}
                  onChange={(e) => setEmailFilter(e.target.value)}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={searching}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {searching ? (
                    <>
                      <span className="inline-block h-3 w-3 animate-spin rounded-full border border-white border-t-transparent" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <span className="text-xs">⌘K</span>
                      <span>Search</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNationalId("");
                    setPassportId("");
                    setName("");
                    setLastName("");
                    setDob("");
                    setPhoneFilter("");
                    setEmailFilter("");
                    loadPatients();
                  }}
                  className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
                >
                  Clear filters & load all
                </button>
              </div>
            </form>

            {/* --- Results --- */}
            <div className="rounded-2xl border border-slate-200 bg-white/90 shadow-sm backdrop-blur">
              {loading ? (
                <div className="p-6 text-sm text-slate-600">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    Loading patients...
                  </div>
                  <p className="text-xs text-slate-500">
                    Fetching the latest patient records. This might take a
                    moment.
                  </p>
                </div>
              ) : error ? (
                <div className="p-4 text-sm text-red-600">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2">
                    <span className="text-xs">⚠️</span>
                    <span>{error}</span>
                  </div>
                </div>
              ) : patients.length === 0 ? (
                <div className="p-6 text-sm text-slate-600">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                    <span className="text-xs">🩺</span>
                    <span>No patients found. Try adjusting your filters.</span>
                  </div>
                </div>
              ) : (
                <div className="overflow-auto rounded-2xl">
                  <table className="min-w-full border-separate border-spacing-0 text-sm text-slate-800">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          HN
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          National ID
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          First Name
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Last Name
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          DOB
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Phone
                        </th>
                        <th className="sticky top-0 z-10 border-b border-slate-200 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Email
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {patients.map((p, idx) => (
                        <tr
                          key={p.id ?? idx}
                          className="border-b border-slate-100 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-2 align-middle text-xs font-medium text-slate-900">
                            {p.patient_hn || "-"}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.national_id || "-"}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.first_name_en || "-"}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.last_name_en || "-"}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.date_of_birth || "-"}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.phone_number || (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-400">
                                N/A
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2 align-middle text-xs text-slate-700">
                            {p.email || (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-400">
                                N/A
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right: Create patient */}
          <form
            onSubmit={handleCreatePatient}
            className="h-fit rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/60 via-white to-white p-4 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-white">
                  +
                </span>
                New patient (demo pre-filled)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* HN / IDs */}
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="HN"
                value={newHN}
                onChange={(e) => setNewHN(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="National ID"
                value={newNationalId}
                onChange={(e) => setNewNationalId(e.target.value)}
                required
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Passport ID"
                value={newPassportId}
                onChange={(e) => setNewPassportId(e.target.value)}
              />

              {/* Thai names */}
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="First name (TH)"
                value={newFirstNameTh}
                onChange={(e) => setNewFirstNameTh(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Middle name (TH)"
                value={newMiddleNameTh}
                onChange={(e) => setNewMiddleNameTh(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Last name (TH)"
                value={newLastNameTh}
                onChange={(e) => setNewLastNameTh(e.target.value)}
              />

              {/* English names */}
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="First name (EN)"
                value={newFirstNameEn}
                onChange={(e) => setNewFirstNameEn(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Middle name (EN)"
                value={newMiddleNameEn}
                onChange={(e) => setNewMiddleNameEn(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Last name (EN)"
                value={newLastNameEn}
                onChange={(e) => setNewLastNameEn(e.target.value)}
              />

              {/* Date, phone, email, gender */}
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                type="date"
                value={newDob}
                onChange={(e) => setNewDob(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Phone"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
              <input
                className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />

              <div className="flex items-center gap-2 text-sm text-slate-700">
                <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Gender
                </label>
                <select
                  className="rounded-lg border border-emerald-100 px-2 py-1 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  value={newGender}
                  onChange={(e) =>
                    setNewGender(e.target.value as "M" | "F" | "")
                  }
                >
                  <option value="">Select</option>
                  <option value="M">M</option>
                  <option value="F">F</option>
                </select>
              </div>
            </div>

            {createError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {createError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? (
                <>
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border border-white border-t-transparent" />
                  Creating...
                </>
              ) : (
                <>
                  <span className="text-xs">➕</span>
                  <span>Create patient</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
