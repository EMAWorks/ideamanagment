import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FEATURES, type FeatureKey } from "@/lib/features";
import { TOUR_STEPS } from "@/lib/tour-steps";
import { PAGE_TOURS, isPageTourItemEnabled } from "@/lib/page-tours";
import { isNotificationTypeActive } from "@/lib/notification-registry";

/** Özellik bayrakları (lib/features.ts) bir özelliği kapatırken üç şeyi
 * birlikte yapmalı: arayüzü gizlemek, yazma action'larını reddetmek,
 * doğrudan açılan sayfaları panoya yönlendirmek. Bu test, bayraklardan
 * biri ileride açılıp kapandığında bu üçlünün sessizce bozulmasını yakalar.
 * Kaynak metne bakar; veritabanı ya da tarayıcı gerektirmez. */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

/** `export async function name(` ile bir sonraki `export ` arasındaki gövde. */
function functionBody(source: string, name: string): string {
  const start = source.indexOf(`export async function ${name}(`);
  if (start < 0) throw new Error(`${name} bulunamadı`);
  const next = source.indexOf("\nexport ", start + 1);
  return source.slice(start, next < 0 ? undefined : next);
}

describe("kapalı özelliğin sayfası panoya yönlendirir", () => {
  const pages: [string, FeatureKey][] = [
    ["app/(app)/workspace/[workspaceId]/overview/page.tsx", "overview"],
    ["app/(app)/workspace/[workspaceId]/archive/page.tsx", "archive"],
    ["app/(app)/workspace/[workspaceId]/projects/page.tsx", "projects"],
    ["app/(app)/workspace/[workspaceId]/project/[projectId]/page.tsx", "projects"],
  ];
  it.each(pages)("%s → FEATURES.%s", (path, key) => {
    expect(read(path)).toMatch(new RegExp(`if \\(!FEATURES\\.${key}\\) redirect\\(`));
  });
});

describe("yazma action'ları bayrakla korunur", () => {
  const guarded: [string, string, FeatureKey][] = [
    ["app/actions/ideaActions.ts", "assignIdea", "assignment"],
    ["app/actions/ideaActions.ts", "toggleIdeaVote", "votes"],
    ["app/actions/ideaActions.ts", "archiveIdea", "archive"],
    ["app/actions/projectActions.ts", "createProject", "projects"],
    ["app/actions/projectActions.ts", "updateProject", "projects"],
    ["app/actions/projectActions.ts", "softDeleteProject", "projects"],
    ["app/actions/projectActions.ts", "convertIdeaToProject", "projects"],
    ["app/actions/projectActions.ts", "setIdeaProject", "projects"],
    ["app/actions/tagActions.ts", "createTag", "tags"],
    ["app/actions/tagActions.ts", "updateTag", "tags"],
    ["app/actions/tagActions.ts", "softDeleteTag", "tags"],
    ["app/actions/tagActions.ts", "setIdeaTags", "tags"],
    ["app/actions/templateActions.ts", "createTemplateFromBoard", "columnTemplates"],
  ];
  it.each(guarded)("%s › %s → %s", (path, name, key) => {
    expect(functionBody(read(path), name)).toContain(`assertFeatureEnabled("${key}"`);
  });

  // Fikir kaydetme etki/efor ve proje alanlarını taşıyor; bu bayraklar
  // kapalı diye kaydetme reddedilirse ürünün kalbi durur.
  it.each(["createIdea", "updateIdea"])("%s hiçbir bayrağa takılmaz", (name) => {
    expect(functionBody(read("app/actions/ideaActions.ts"), name)).not.toContain("assertFeatureEnabled");
  });

  // Arşivden ve silmeden geri dönüş yolları her zaman açık kalmalı:
  // kapalı bir özelliğin verisi geri getirilemez hale gelmesin.
  it.each([
    ["app/actions/ideaActions.ts", "restoreArchivedIdea"],
    ["app/actions/projectActions.ts", "undoDeleteProject"],
    ["app/actions/projectActions.ts", "restoreArchivedProject"],
    ["app/actions/tagActions.ts", "undoDeleteTag"],
  ])("%s › %s geri alma yolu açık", (path, name) => {
    expect(functionBody(read(path), name)).not.toContain("assertFeatureEnabled");
  });
});

describe("turlar kapalı özelliği anlatmaz", () => {
  it("ürün turunda kapalı bir özelliğe ait adım yok", () => {
    for (const step of TOUR_STEPS) {
      if (step.feature) expect(FEATURES[step.feature]).toBe(true);
    }
  });

  it("sayfa turu süzgeci bayrağa uyuyor", () => {
    for (const tour of Object.values(PAGE_TOURS)) {
      for (const step of tour.steps) {
        if (step.feature) expect(isPageTourItemEnabled(step)).toBe(FEATURES[step.feature]);
      }
    }
  });
});

describe("bildirim zili: konseyin dördüncü tur kararı", () => {
  it("yorum, @ ve alana katılım açık; atama ve aşama değişikliği kapalı", () => {
    expect(isNotificationTypeActive("comment_added")).toBe(true);
    expect(isNotificationTypeActive("mention")).toBe(true);
    expect(isNotificationTypeActive("workspace_joined")).toBe(true);
    expect(isNotificationTypeActive("idea_moved")).toBe(false);
    // Atama bildirimi atama özelliğiyle birlikte açılır, tek başına değil.
    expect(isNotificationTypeActive("idea_assigned")).toBe(FEATURES.assignment);
  });

  it("alana katılım bildirimi yalnız sahip ve yöneticilere gider", () => {
    const body = functionBody(read("app/actions/workspaceActions.ts"), "joinWorkspaceByInviteCode") +
      functionBody(read("app/actions/workspaceActions.ts"), "acceptWorkspaceInvite");
    expect(body).toContain('.in("role", ["OWNER", "ADMIN"])');
  });
});

describe("MD içe aktarma bayrağı", () => {
  it("düğme bayrağa bağlı", () => {
    const source = read("components/editor/tiptap-editor.tsx");
    expect(source).toContain("FEATURES.markdownImport &&");
    expect(source.indexOf("FEATURES.markdownImport &&")).toBeLessThan(source.indexOf("MD İçe Aktar"));
  });
});
