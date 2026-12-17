"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ResolveCandidate } from "@/lib/places/types";

interface SelectBusinessClientProps {
  initialQuery: string;
  template?: string;
}

function formatDistance(meters?: number): string | null {
  if (typeof meters !== "number") return null;
  if (meters < 1000) return `${meters} m away`;
  return `${(meters / 1000).toFixed(1)} km away`;
}

export function SelectBusinessClient({
  initialQuery,
  template,
}: SelectBusinessClientProps) {
  const router = useRouter();
  const t = useTranslations("Select");
  const [searchInput, setSearchInput] = React.useState(initialQuery);
  const [loading, setLoading] = React.useState(Boolean(initialQuery.trim()));
  const [error, setError] = React.useState<string | null>(null);
  const [candidates, setCandidates] = React.useState<ResolveCandidate[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const steps = [
    { num: 1, label: t("step1") },
    { num: 2, label: t("step2") },
    { num: 3, label: t("step3") },
    { num: 4, label: t("step4") },
  ];

  const runResolve = React.useCallback(
    async (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setCandidates([]);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed }),
        });

        const data = (await res.json()) as {
          ok: boolean;
          candidates?: ResolveCandidate[];
          error?: string;
        };

        if (res.status === 401) {
          window.location.href = `/signin?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
          return;
        }

        if (!res.ok || !data.ok) {
          setCandidates([]);
          setError(data.error || t("errGeneric"));
          return;
        }

        const list = data.candidates ?? [];
        setCandidates(list);
        setSelectedId(list[0]?.placeId ?? null);
      } catch (err) {
        setCandidates([]);
        setError(err instanceof Error ? err.message : t("errNetwork"));
      } finally {
        setLoading(false);
      }
    },
    [t]
  );

  React.useEffect(() => {
    setSearchInput(initialQuery);
    void runResolve(initialQuery);
  }, [initialQuery, runResolve]);

  function handleSearchAgain(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setError(t("errEmpty"));
      return;
    }
    router.push(
      `/select?q=${encodeURIComponent(trimmed)}${template ? `&template=${encodeURIComponent(template)}` : ""}`
    );
  }

  function handleSelectCandidate(placeId: string) {
    router.push(
      `/generate?placeId=${encodeURIComponent(placeId)}${template ? `&template=${encodeURIComponent(template)}` : ""}`
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-8">
      {/* Top row: Back + Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{t("backToSearch")}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="teal" pill className="uppercase tracking-wider">
            {t("stepBadge")}
          </Chip>
          <div className="hidden md:flex flex-wrap items-center gap-2 text-xs text-text-secondary ml-2">
            {steps.map((s, idx) => (
              <React.Fragment key={s.num}>
                <span
                  className={
                    s.num === 1
                      ? "font-semibold text-primary"
                      : "text-text-secondary"
                  }
                >
                  {s.label}
                </span>
                {idx < steps.length - 1 && <span className="text-border">/</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-headline-xl text-text-primary">{t("heading")}</h1>
        <p className="text-base text-text-secondary">
          {candidates.length === 1 ? t("subtitleSingle") : t("subtitleMultiple")}
        </p>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1">
                <Skeleton className="w-20 h-20 rounded-[10px] shrink-0" />
                <div className="space-y-2 flex-1 max-w-md">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-64" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Skeleton className="h-10 w-28 rounded-[10px]" />
            </Card>
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-error-tint border border-error/20 rounded-card p-5 flex items-start gap-3">
          <AlertCircle
            className="w-5 h-5 text-error shrink-0 mt-0.5"
            strokeWidth={1.5}
          />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-error">{t("errTitle")}</h2>
            <p className="text-sm text-text-primary">{error}</p>
          </div>
        </div>
      )}

      {/* Candidates */}
      {!loading && !error && candidates.length > 0 && (
        <div className="flex flex-col gap-4">
          {candidates.map((candidate, index) => {
            const isSelected = selectedId === candidate.placeId;
            const distLabel = formatDistance(candidate.distanceMeters);
            const isPrimaryBtn = index === 0 || isSelected;

            return (
              <div
                key={candidate.placeId}
                onClick={() => setSelectedId(candidate.placeId)}
                className={`bg-surface rounded-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 cursor-pointer transition-all border ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/15"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                  {candidate.photoName ? (
                    <div className="relative w-20 h-20 rounded-[10px] overflow-hidden shrink-0 border border-border bg-surface-subtle">
                      <Image
                        src={`/api/photo?name=${encodeURIComponent(
                          candidate.photoName
                        )}&maxWidthPx=320`}
                        alt={candidate.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-[10px] bg-teal-tint-alt text-primary flex items-center justify-center shrink-0 border border-border">
                      <MapPin className="w-6 h-6" strokeWidth={1.5} />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip
                        variant={
                          candidate.matchLabel === "Exact match"
                            ? "teal"
                            : "subtle"
                        }
                      >
                        {candidate.matchLabel}
                      </Chip>
                      {distLabel && (
                        <span className="text-xs text-text-secondary">
                          {distLabel}
                        </span>
                      )}
                    </div>

                    <h2 className="text-headline-sm text-text-primary truncate">
                      {candidate.name}
                    </h2>
                    <p className="text-sm text-text-secondary truncate">
                      {candidate.address}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary pt-0.5">
                      {typeof candidate.rating === "number" && (
                        <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                          <Star
                            className="w-3.5 h-3.5 text-warning fill-warning"
                            strokeWidth={1.5}
                          />
                          {candidate.rating.toFixed(1)}
                          {typeof candidate.userRatingCount === "number" && (
                            <span className="font-normal text-text-secondary">
                              {t("reviewsCount", {
                                count: candidate.userRatingCount,
                              })}
                            </span>
                          )}
                        </span>
                      )}
                      {typeof candidate.rating === "number" && <span>•</span>}
                      <span className="capitalize">
                        {candidate.primaryTypeLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  variant={isPrimaryBtn ? "primary" : "secondary"}
                  className="w-full sm:w-auto shrink-0 whitespace-nowrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectCandidate(candidate.placeId);
                  }}
                >
                  <span>{t("selectBtn")}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Search again */}
      <div className="mt-4 pt-8 border-t border-border flex flex-col gap-3">
        <label
          htmlFor="search-again-input"
          className="text-sm font-medium text-text-primary"
        >
          {t("searchAgainLabel")}
        </label>
        <form onSubmit={handleSearchAgain} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              id="search-again-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("searchAgainPlaceholder")}
              leadingIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0 whitespace-nowrap">
            {t("searchBtn")}
          </Button>
        </form>
      </div>
    </div>
  );
}
