"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  isBuiltinSectionId,
  type BuiltinSectionId,
  type SectionCopy,
  type SectionId,
} from "@/lib/ai/schema";

type Field = "eyebrow" | "title" | "body" | "cta";

interface FieldDef {
  field: Field;
  labelKey: string;
  max: number;
  multiline?: boolean;
  /** Only shown on template layouts (classic layouts don't render it). */
  templateOnly?: boolean;
}

const EYEBROW: FieldDef = { field: "eyebrow", labelKey: "fieldEyebrow", max: 60, templateOnly: true };
const TITLE: FieldDef = { field: "title", labelKey: "fieldTitle", max: 120 };
const BODY: FieldDef = { field: "body", labelKey: "fieldBody", max: 600, multiline: true, templateOnly: true };

const FIELDS: Record<BuiltinSectionId, FieldDef[]> = {
  hero: [{ ...EYEBROW, labelKey: "fieldHeroEyebrow" }],
  about: [EYEBROW],
  highlights: [EYEBROW, { ...TITLE, labelKey: "fieldHighlightsTitle" }, BODY],
  services: [EYEBROW, TITLE, BODY],
  gallery: [EYEBROW, TITLE, BODY],
  reviews: [EYEBROW, TITLE, BODY],
  hours: [EYEBROW, TITLE, BODY],
  location: [EYEBROW, TITLE, BODY],
  contact: [
    { ...TITLE, labelKey: "fieldContactTitle" },
    { field: "body", labelKey: "fieldContactBody", max: 600, multiline: true },
    { field: "cta", labelKey: "fieldContactCta", max: 48, templateOnly: true },
  ],
};

const DEFAULT_HINT_KEY: Partial<Record<BuiltinSectionId, Partial<Record<Field, string>>>> = {
  hero: { eyebrow: "hintBusinessType" },
  gallery: { title: "hintGalleryTitle" },
  reviews: { title: "hintReviewsTitle" },
  hours: { title: "hintHoursTitle" },
  location: { title: "hintLocationTitle" },
  contact: { title: "hintContactTitle", body: "hintContactBody", cta: "hintContactCta" },
};

const inputClass =
  "w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary";

export function SectionTextFields({
  section,
  copy,
  hasTemplate,
  onChange,
}: {
  section: SectionId;
  copy: Record<string, SectionCopy> | undefined;
  hasTemplate: boolean;
  onChange: (id: string, field: Field, value: string) => void;
}) {
  const t = useTranslations("Editor");
  if (!isBuiltinSectionId(section)) return null;
  const defs = FIELDS[section].filter((f) => hasTemplate || !f.templateOnly);
  const showFooter = section === "contact" && hasTemplate;
  if (defs.length === 0 && !showFooter) return null;
  const hintKeys = DEFAULT_HINT_KEY[section] ?? {};

  return (
    <div className="pt-4 border-t border-border space-y-3" data-testid="section-text-fields">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary block">
          {t("sectionTextTitle")}
        </span>
        <p className="text-xs text-text-secondary mt-0.5">
          {t("sectionTextSubtitle")}
        </p>
      </div>
      {defs.map((def) => {
        const value = copy?.[section]?.[def.field] ?? "";
        const id = `copy-${section}-${def.field}`;
        const hintKey = hintKeys[def.field];
        const placeholderText = hintKey ? t(`sectionFields.${hintKey}`) : t("sectionFields.hintDefault");
        return (
          <div key={def.field} className="space-y-1">
            <label htmlFor={id} className="block text-xs font-medium text-text-primary">
              {t(`sectionFields.${def.labelKey}`)}
            </label>
            {def.multiline ? (
              <textarea
                id={id}
                rows={3}
                maxLength={def.max}
                value={value}
                placeholder={placeholderText}
                onChange={(e) => onChange(section, def.field, e.target.value)}
                className={`${inputClass} resize-y`}
              />
            ) : (
              <input
                id={id}
                type="text"
                maxLength={def.max}
                value={value}
                placeholder={placeholderText}
                onChange={(e) => onChange(section, def.field, e.target.value)}
                className={inputClass}
              />
            )}
          </div>
        );
      })}
      {showFooter && (
        <div className="space-y-1">
          <label htmlFor="copy-footer-body" className="block text-xs font-medium text-text-primary">
            {t("footerTaglineLabel")}
          </label>
          <input
            id="copy-footer-body"
            type="text"
            maxLength={600}
            value={copy?.footer?.body ?? ""}
            placeholder={t("sectionFields.hintBusinessType")}
            onChange={(e) => onChange("footer", "body", e.target.value)}
            className={inputClass}
          />
        </div>
      )}
      {!hasTemplate && (
        <p className="text-xs text-text-secondary leading-relaxed">
          {t("templateHintNotice")}
        </p>
      )}
    </div>
  );
}
