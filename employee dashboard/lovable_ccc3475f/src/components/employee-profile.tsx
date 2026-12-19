import { useEffect, useRef, useState, type FormEvent } from "react";
import { BriefcaseBusiness, Camera, GraduationCap, Save, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

const PROFILE_PHOTO_BUCKET = "employee-profile-photos";
const MAX_PROFILE_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_PROFILE_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type ProfileDraft = {
  full_name: string;
  job_title: string;
  department: string;
  phone: string;
  qualification: string;
  experience_years: string;
  professional_summary: string;
  avatar_path: string | null;
};

const EMPTY_PROFILE: ProfileDraft = {
  full_name: "",
  job_title: "",
  department: "",
  phone: "",
  qualification: "",
  experience_years: "0",
  professional_summary: "",
  avatar_path: null,
};

export function EmployeeProfile({ userId, email }: { userId: string; email: string }) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileDraft>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [savedPhotoUrl, setSavedPhotoUrl] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setMessage("Your profile could not be loaded. Please refresh and try again.");
        setMessageIsError(true);
        setLoading(false);
        return;
      }

      if (data) {
        setProfile({
          full_name: data.full_name,
          job_title: data.job_title,
          department: data.department,
          phone: data.phone,
          qualification: data.qualification,
          experience_years: String(data.experience_years),
          professional_summary: data.professional_summary,
          avatar_path: data.avatar_path,
        });

        if (data.avatar_path) {
          const { data: signedPhoto } = await supabase.storage
            .from(PROFILE_PHOTO_BUCKET)
            .createSignedUrl(data.avatar_path, 60 * 60);
          if (active) setSavedPhotoUrl(signedPhoto?.signedUrl ?? null);
        }
      }

      if (active) setLoading(false);
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!selectedPhoto) {
      setPhotoPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedPhoto);
    setPhotoPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedPhoto]);

  function updateProfile<K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function handlePhotoChange(file: File | undefined) {
    setMessage("");
    if (!file) return;
    if (!ALLOWED_PROFILE_PHOTO_TYPES.has(file.type)) {
      setMessage("Choose a JPG, PNG, or WebP image.");
      setMessageIsError(true);
      return;
    }
    if (file.size > MAX_PROFILE_PHOTO_BYTES) {
      setMessage("Profile photos must be 2 MB or smaller.");
      setMessageIsError(true);
      return;
    }
    setSelectedPhoto(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setMessageIsError(false);

    if (!profile.full_name.trim()) {
      setMessage("Enter your name before saving your profile.");
      setMessageIsError(true);
      return;
    }

    const experienceYears = Number(profile.experience_years);
    if (!Number.isInteger(experienceYears) || experienceYears < 0) {
      setMessage("Enter a whole number of years, starting at zero.");
      setMessageIsError(true);
      return;
    }

    setSaving(true);
    let avatarPath = profile.avatar_path;
    let newlyUploadedPath: string | null = null;

    if (selectedPhoto) {
      const extension = selectedPhoto.type === "image/png" ? "png" : selectedPhoto.type === "image/webp" ? "webp" : "jpg";
      newlyUploadedPath = `${userId}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(PROFILE_PHOTO_BUCKET)
        .upload(newlyUploadedPath, selectedPhoto, {
          cacheControl: "3600",
          contentType: selectedPhoto.type,
          upsert: false,
        });

      if (uploadError) {
        setMessage("Your photo could not be uploaded. Check its format and size, then try again.");
        setMessageIsError(true);
        setSaving(false);
        return;
      }
      avatarPath = newlyUploadedPath;
    }

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          full_name: profile.full_name.trim(),
          job_title: profile.job_title.trim(),
          department: profile.department.trim(),
          phone: profile.phone.trim(),
          qualification: profile.qualification.trim(),
          experience_years: experienceYears,
          professional_summary: profile.professional_summary.trim(),
          avatar_path: avatarPath,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select("*")
      .single();

    if (error || !data) {
      if (newlyUploadedPath) {
        await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([newlyUploadedPath]);
      }
      setMessage("Your profile could not be saved. Please try again.");
      setMessageIsError(true);
      setSaving(false);
      return;
    }

    const previousAvatarPath = profile.avatar_path;
    setProfile({
      full_name: data.full_name,
      job_title: data.job_title,
      department: data.department,
      phone: data.phone,
      qualification: data.qualification,
      experience_years: String(data.experience_years),
      professional_summary: data.professional_summary,
      avatar_path: data.avatar_path,
    });
    setSelectedPhoto(null);

    if (data.avatar_path) {
      const { data: signedPhoto } = await supabase.storage
        .from(PROFILE_PHOTO_BUCKET)
        .createSignedUrl(data.avatar_path, 60 * 60);
      setSavedPhotoUrl(signedPhoto?.signedUrl ?? null);
    } else {
      setSavedPhotoUrl(null);
    }

    if (newlyUploadedPath && previousAvatarPath && newlyUploadedPath !== previousAvatarPath) {
      await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([previousAvatarPath]);
    }

    setMessage("Your profile has been saved.");
    setMessageIsError(false);
    setSaving(false);
  }

  const displayedPhoto = photoPreviewUrl ?? savedPhotoUrl;

  return (
    <div className="space-y-7">
      <header>
        <p className="text-sm font-medium text-primary">Employee account</p>
        <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">My profile</h2>
        <p className="mt-2 text-sm text-muted-foreground">Your professional details and contact information.</p>
      </header>

      {loading ? (
        <p role="status" className="border-y border-border py-6 text-sm text-muted-foreground">Loading your profile…</p>
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="border-y border-border">
          <div className="grid gap-7 py-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-9">
            <section className="flex flex-col items-center border-b border-border pb-6 text-center lg:items-start lg:border-b-0 lg:border-r lg:pr-8 lg:text-left">
              <div className="grid size-28 place-items-center overflow-hidden rounded-full border border-border bg-secondary text-secondary-foreground">
                {displayedPhoto ? (
                  <img src={displayedPhoto} alt={`${profile.full_name || "Employee"} profile`} className="size-full object-cover" />
                ) : (
                  <UserRound className="size-12" aria-hidden="true" />
                )}
              </div>
              <p className="mt-4 font-medium text-foreground">Profile photo</p>
              <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, or WebP · up to 2 MB</p>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-label="Choose a profile photo"
                onChange={(event) => {
                  handlePhotoChange(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => photoInputRef.current?.click()}>
                <Camera aria-hidden="true" />
                {selectedPhoto ? "Change photo" : "Upload photo"}
              </Button>
              {selectedPhoto ? <p className="mt-2 max-w-full truncate text-xs text-muted-foreground">{selectedPhoto.name}</p> : null}
            </section>

            <section className="min-w-0">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness className="size-5 text-primary" aria-hidden="true" />
                <h3 className="font-semibold text-foreground">Professional details</h3>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <ProfileInput id="employee-full-name" label="Full name" value={profile.full_name} required onChange={(value) => updateProfile("full_name", value)} />
                <ProfileInput id="employee-job-title" label="Job title" value={profile.job_title} onChange={(value) => updateProfile("job_title", value)} />
                <ProfileInput id="employee-department" label="Department or practice area" value={profile.department} onChange={(value) => updateProfile("department", value)} />
                <ProfileInput id="employee-phone" label="Phone number" type="tel" value={profile.phone} onChange={(value) => updateProfile("phone", value)} />
                <div className="relative">
                  <GraduationCap className="pointer-events-none absolute left-3 top-9 size-4 text-muted-foreground" aria-hidden="true" />
                  <ProfileInput id="employee-qualification" label="Qualification" value={profile.qualification} onChange={(value) => updateProfile("qualification", value)} inputClassName="pl-9" />
                </div>
                <ProfileInput
                  id="employee-experience"
                  label="Years of experience"
                  type="number"
                  min={0}
                  step={1}
                  value={profile.experience_years}
                  required
                  onChange={(value) => updateProfile("experience_years", value)}
                />
                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="employee-summary" className="text-sm font-medium text-foreground">Professional summary</label>
                  <Textarea
                    id="employee-summary"
                    value={profile.professional_summary}
                    maxLength={1000}
                    rows={4}
                    onChange={(event) => updateProfile("professional_summary", event.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="employee-email" className="text-sm font-medium text-foreground">Work email</label>
                  <Input id="employee-email" type="email" value={email} readOnly aria-readonly="true" />
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-4">
            <p role={messageIsError ? "alert" : "status"} className={`min-h-5 text-sm ${messageIsError ? "text-destructive" : "text-muted-foreground"}`}>
              {message}
            </p>
            <Button type="submit" disabled={saving}>
              <Save aria-hidden="true" />
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function ProfileInput({
  id,
  label,
  value,
  onChange,
  type = "text",
  min,
  step,
  required = false,
  inputClassName = "",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "tel" | "number";
  min?: number;
  step?: number;
  required?: boolean;
  inputClassName?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      <Input
        id={id}
        type={type}
        min={min}
        step={step}
        value={value}
        required={required}
        className={inputClassName}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}