"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FOOD_HABITS,
  MAX_CUSTOM_TAGS,
  MAX_TAG_LENGTH,
  OCCUPATION_OPTIONS,
  POKHARA_AREAS,
  TAG_PRESETS,
} from "@/lib/constants";
import { createFlatmate, updateFlatmate } from "@/lib/data";
import type {
  DemoUser,
  FlatmateRequirement,
  FlatOwnership,
} from "@/lib/types";
import { validateFlatmateInput } from "@/lib/validation";

const OCCUPATION_TAGS = ["Remote / Freelancer", "Hospitality / Tourism"];

function initialOccupation(profile?: FlatmateRequirement): string {
  if (!profile?.occupation_type) return "working_professional";
  if (profile.occupation_type === "other") {
    const tag = profile.tags.find((item) => OCCUPATION_TAGS.includes(item));
    if (tag === "Remote / Freelancer") return "other:remote";
    if (tag === "Hospitality / Tourism") return "other:hospitality";
    return "other";
  }
  return profile.occupation_type;
}

function toNumberOrNull(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

export function FlatmateForm({
  currentUser,
  profile,
}: {
  currentUser: DemoUser;
  profile?: FlatmateRequirement;
}) {
  const router = useRouter();
  const initialVisibleTags = (profile?.tags ?? []).filter(
    (tag) => !OCCUPATION_TAGS.includes(tag)
  );

  const [title, setTitle] = useState(profile?.title ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [age, setAge] = useState(profile?.age != null ? String(profile.age) : "");
  const [occupationChoice, setOccupationChoice] = useState(
    initialOccupation(profile)
  );
  const [location, setLocation] = useState(profile?.location ?? "");
  const [budget, setBudget] = useState(
    profile?.budget_npr != null ? String(profile.budget_npr) : ""
  );
  const [ownership, setOwnership] = useState<FlatOwnership | "">(
    profile?.flat_ownership ?? ""
  );
  const [availableFrom, setAvailableFrom] = useState(
    profile?.available_from ?? ""
  );
  const [maxOccupants, setMaxOccupants] = useState(
    profile?.max_occupants != null ? String(profile.max_occupants) : ""
  );
  const [language, setLanguage] = useState(profile?.language ?? "");
  const [foodHabits, setFoodHabits] = useState(profile?.food_habits ?? "");
  const [lateNight, setLateNight] = useState(profile?.late_night ?? false);
  const [smoking, setSmoking] = useState(profile?.smoking_allowed ?? false);
  const [drinking, setDrinking] = useState(profile?.drinking_allowed ?? false);
  const [gender, setGender] = useState(profile?.gender ?? "");
  const [preferredGender, setPreferredGender] = useState(
    profile?.preferred_flatmate_gender ?? ""
  );
  const [religion, setReligion] = useState(profile?.religion ?? "");
  const [tags, setTags] = useState<string[]>(initialVisibleTags);
  const [customTags, setCustomTags] = useState<string[]>(
    initialVisibleTags.filter(
      (tag) => !TAG_PRESETS.includes(tag as (typeof TAG_PRESETS)[number])
    )
  );
  const [customInput, setCustomInput] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const occupationOption =
    OCCUPATION_OPTIONS.find((option) => option.value === occupationChoice) ??
    OCCUPATION_OPTIONS[0];

  function togglePreset(tag: string) {
    setTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  }

  function addCustomTag() {
    const next = customInput.trim();
    if (!next) return;
    if (next.length > MAX_TAG_LENGTH) {
      toast.error(`Tags must be ${MAX_TAG_LENGTH} characters or fewer.`);
      return;
    }
    if (tags.includes(next)) {
      toast.error("That tag is already selected.");
      return;
    }
    if (customTags.length >= MAX_CUSTOM_TAGS) {
      toast.error(`You can add up to ${MAX_CUSTOM_TAGS} custom tags.`);
      return;
    }
    setTags((current) => [...current, next]);
    setCustomTags((current) => [...current, next]);
    setCustomInput("");
  }

  function removeTag(tag: string) {
    setTags((current) => current.filter((item) => item !== tag));
    setCustomTags((current) => current.filter((item) => item !== tag));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);

    const finalTags = occupationOption.tag
      ? [...tags, occupationOption.tag]
      : tags;
    const values = {
      title,
      bio,
      age: toNumberOrNull(age),
      location,
      budget_npr: toNumberOrNull(budget),
      max_occupants: toNumberOrNull(maxOccupants),
      tags: finalTags,
    };
    const nextErrors = validateFlatmateInput(values);

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      toast.error(nextErrors[0]);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: values.title.trim(),
        bio: values.bio.trim() || null,
        age: values.age,
        occupation_type: occupationOption.type,
        location: values.location,
        budget_npr: values.budget_npr,
        flat_ownership: ownership || null,
        available_from: availableFrom || null,
        max_occupants: values.max_occupants,
        smoking_allowed: smoking,
        drinking_allowed: drinking,
        late_night: lateNight,
        language: language.trim() || null,
        food_habits: foodHabits || null,
        gender: gender.trim() || null,
        preferred_flatmate_gender: preferredGender.trim() || null,
        religion: religion.trim() || null,
        tags: values.tags,
      };

      if (profile) {
        await updateFlatmate(profile.id, payload);
        toast.success("Flatmate profile updated");
        router.push(`/flatmates/${profile.id}`);
      } else {
        const created = await createFlatmate({
          user_id: currentUser.id,
          ...payload,
        });
        toast.success("Flatmate profile created");
        router.push(`/flatmates/${created.id}`);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save the profile."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={profile ? `/flatmates/${profile.id}` : "/flatmates"}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <p className="text-xs text-slate-500">
          {profile ? "Editing your profile" : "New flatmate profile"}
        </p>
      </div>

      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
          {profile ? "Edit profile" : "Find a compatible flatmate"}
        </p>
        <h1 className="mt-1 text-balance font-heading text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {profile ? profile.title : "Tell Pokhara how you live"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
          Share your budget, flat status, and daily habits. Contact details stay
          private until you accept a request.
        </p>
      </div>

      {errors.length > 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <p className="font-medium">Please fix the following:</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          Basic info
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="flatmate-title">Profile headline</Label>
            <Input
              id="flatmate-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Working professional looking for a calm shared flat"
              className="h-10 rounded-xl border-slate-200"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-age">Age</Label>
            <Input
              id="flatmate-age"
              type="number"
              min={18}
              max={90}
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="24"
              className="h-10 rounded-xl border-slate-200 font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-occupation">Occupation</Label>
            <select
              id="flatmate-occupation"
              value={occupationChoice}
              onChange={(event) => setOccupationChoice(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            >
              {OCCUPATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-area">Pokhara area</Label>
            <select
              id="flatmate-area"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              required
            >
              <option value="">Choose an area</option>
              {POKHARA_AREAS.map((area) => (
                <option key={area.name} value={area.name}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="flatmate-bio">About me</Label>
            <Textarea
              id="flatmate-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="A short introduction: your routine, what you value in a flatmate, and what the flat is like."
              className="min-h-28 rounded-xl border-slate-200"
              maxLength={800}
            />
            <p className="text-[11px] text-slate-500">{bio.length}/800 characters</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          Flat details & share
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="flatmate-ownership">Flat status</Label>
            <select
              id="flatmate-ownership"
              value={ownership}
              onChange={(event) =>
                setOwnership(event.target.value as FlatOwnership | "")
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Not specified</option>
              <option value="own">Own Flat</option>
              <option value="rented">Rented Flat</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-available">Available from</Label>
            <Input
              id="flatmate-available"
              type="date"
              value={availableFrom}
              onChange={(event) => setAvailableFrom(event.target.value)}
              className="h-10 rounded-xl border-slate-200 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-budget">Monthly budget (NPR)</Label>
            <Input
              id="flatmate-budget"
              type="number"
              min={1}
              step={1}
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              placeholder="10000"
              className="h-10 rounded-xl border-slate-200 font-mono tabular-nums"
            />
            <p className="text-[11px] text-slate-500">Rent share / max budget</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-occupants">Maximum occupants</Label>
            <Input
              id="flatmate-occupants"
              type="number"
              min={1}
              step={1}
              value={maxOccupants}
              onChange={(event) => setMaxOccupants(event.target.value)}
              placeholder="2"
              className="h-10 rounded-xl border-slate-200 font-mono tabular-nums"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          Language, food & lifestyle
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="flatmate-language">Languages</Label>
            <Input
              id="flatmate-language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              placeholder="Nepali, English"
              className="h-10 rounded-xl border-slate-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flatmate-food">Food habits</Label>
            <select
              id="flatmate-food"
              value={foodHabits}
              onChange={(event) => setFoodHabits(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Not specified</option>
              {FOOD_HABITS.map((habit) => (
                <option key={habit} value={habit}>
                  {habit}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="flatmate-smoking"
                checked={smoking}
                onCheckedChange={(checked) => setSmoking(Boolean(checked))}
              />
              <Label
                htmlFor="flatmate-smoking"
                className="text-sm font-normal text-slate-600"
              >
                Smoking allowed
              </Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="flatmate-drinking"
                checked={drinking}
                onCheckedChange={(checked) => setDrinking(Boolean(checked))}
              />
              <Label
                htmlFor="flatmate-drinking"
                className="text-sm font-normal text-slate-600"
              >
                Drinking allowed
              </Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="flatmate-late"
                checked={lateNight}
                onCheckedChange={(checked) => setLateNight(Boolean(checked))}
              />
              <Label
                htmlFor="flatmate-late"
                className="text-sm font-normal text-slate-600"
              >
                Late-night friendly
              </Label>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-base font-semibold text-slate-900">
            Habits & interests
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {customTags.length}/{MAX_CUSTOM_TAGS} custom
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Pick a few tags that describe your routine.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {TAG_PRESETS.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => togglePreset(tag)}
                className={
                  selected
                    ? "rounded-lg border border-teal-200/80 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700"
                    : "rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }
              >
                {tag}
              </button>
            );
          })}
        </div>

        {tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-slate-400 hover:text-rose-600"
                  aria-label={`Remove ${tag}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={customInput}
            onChange={(event) => setCustomInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustomTag();
              }
            }}
            placeholder="Add a custom tag"
            maxLength={MAX_TAG_LENGTH}
            className="h-10 rounded-xl border-slate-200"
          />
          <Button
            type="button"
            variant="outline"
            onClick={addCustomTag}
            className="h-10 shrink-0 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Add tag
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          Optional privacy fields
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Only fill these in if you want them shown on your profile.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="flatmate-gender">Gender</Label>
            <Input
              id="flatmate-gender"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              placeholder="Optional"
              className="h-10 rounded-xl border-slate-200"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="flatmate-preferred">
              Preferred flatmate gender
            </Label>
            <Input
              id="flatmate-preferred"
              value={preferredGender}
              onChange={(event) => setPreferredGender(event.target.value)}
              placeholder="Optional"
              className="h-10 rounded-xl border-slate-200"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="flatmate-religion">Religion</Label>
            <Input
              id="flatmate-religion"
              value={religion}
              onChange={(event) => setReligion(event.target.value)}
              placeholder="Optional"
              className="h-10 rounded-xl border-slate-200"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href={profile ? `/flatmates/${profile.id}` : "/flatmates"}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <Button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-xl bg-teal-700 px-4 hover:bg-teal-800"
        >
          <Save className="h-4 w-4" />
          {submitting
            ? "Saving…"
            : profile
              ? "Save changes"
              : "Create profile"}
        </Button>
      </div>
    </form>
  );
}
