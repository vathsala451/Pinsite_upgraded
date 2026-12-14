"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Eye,
  UploadCloud,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

export type ViewportMode = "desktop" | "tablet" | "mobile";

interface EditorShellProps {
  siteName: string;
  status: "draft" | "published";
  viewport: ViewportMode;
  onViewportChange: (mode: ViewportMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  saveState: "saved" | "saving" | "error";
  onPreview: () => void;
  onPublish: () => void;
  isPublishing?: boolean;
  leftSidebar: React.ReactNode;
  rightInspector: React.ReactNode;
  children: React.ReactNode;
}

export function EditorShell({
  siteName,
  status,
  viewport,
  onViewportChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  saveState,
  onPreview,
  onPublish,
  isPublishing = false,
  leftSidebar,
  rightInspector,
  children,
}: EditorShellProps) {
  const t = useTranslations("Editor");

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-background">
      {/* Full-screen Editor Top Bar */}
      <header className="h-14 bg-surface border-b border-border px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/sites"
            aria-label={t("backToSites")}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-subtle transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <span className="font-headline font-semibold text-sm sm:text-base text-text-primary truncate">
            {siteName}
          </span>
          <Chip
            variant={status === "published" ? "teal" : "subtle"}
            pill
            className="shrink-0 whitespace-nowrap"
          >
            {status === "published" ? t("published") : t("draft")}
          </Chip>
        </div>

        {/* Viewport Toggle */}
        <div className="hidden md:flex items-center bg-surface-subtle border border-border rounded-[10px] p-1 gap-1 shrink-0">
          {(
            [
              { id: "desktop", label: t("desktop"), Icon: Monitor },
              { id: "tablet", label: t("tablet"), Icon: Tablet },
              { id: "mobile", label: t("mobile"), Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = viewport === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onViewportChange(id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active
                    ? "bg-surface text-text-primary shadow-sm border border-border"
                    : "text-text-secondary hover:text-text-primary border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-text-secondary">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label={t("undo")}
              className="p-1.5 rounded-lg hover:bg-surface-subtle disabled:opacity-40 transition-colors"
            >
              <Undo2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label={t("redo")}
              className="p-1.5 rounded-lg hover:bg-surface-subtle disabled:opacity-40 transition-colors"
            >
              <Redo2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <span className="mx-1.5 text-border">|</span>
            <span className="text-xs text-text-secondary whitespace-nowrap">
              {saveState === "saving"
                ? t("saving")
                : saveState === "error"
                  ? t("saveFailed")
                  : t("saved")}
            </span>
          </div>

          <LanguageSwitcher variant="header" />

          <Button
            variant="secondary"
            size="sm"
            onClick={onPreview}
            className="whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t("preview")}</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onPublish}
            disabled={isPublishing}
            className="whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span>{isPublishing ? t("publishing") : t("publish")}</span>
          </Button>
        </div>
      </header>

      {/* Workspace 3-pane */}
      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[280px] bg-surface border-r border-border flex flex-col shrink-0 overflow-hidden">
          {leftSidebar}
        </aside>
        <main className="flex-1 bg-surface-subtle p-4 md:p-6 overflow-auto flex items-start justify-center">
          {children}
        </main>
        <aside className="w-[300px] bg-surface border-l border-border flex flex-col shrink-0 overflow-y-auto">
          {rightInspector}
        </aside>
      </div>
    </div>
  );
}
