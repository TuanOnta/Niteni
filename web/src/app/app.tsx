import { Route, Routes } from "react-router";

import { messageOf } from "../api/client";
import { HandDrawn } from "../batik/hand-drawn";
import { TodayPage } from "../features/today/today-page";
import { useVaultStatus } from "../features/vault/queries";
import { SetUp } from "../features/vault/set-up";
import { Unlock } from "../features/vault/unlock";
import { Button } from "../ui/button";
import { Problem } from "../ui/notice";
import { NotFoundPage } from "./not-found-page";
import { onDemand } from "./on-demand";
import { Shell } from "./shell";

const AssessmentPage = onDemand(
  "AssessmentPage",
  () => import("../features/assessments/assessment-page"),
);
const AssessmentsPage = onDemand(
  "AssessmentsPage",
  () => import("../features/assessments/assessments-page"),
);
const AssetPage = onDemand("AssetPage", () => import("../features/assets/asset-page"));
const AssetsPage = onDemand("AssetsPage", () => import("../features/assets/assets-page"));
const AttackPage = onDemand("AttackPage", () => import("../features/attack/attack-page"));
const CvePage = onDemand("CvePage", () => import("../features/cves/cve-page"));
const CvesPage = onDemand("CvesPage", () => import("../features/cves/cves-page"));
const DetectionPage = onDemand(
  "DetectionPage",
  () => import("../features/detections/detection-page"),
);
const DetectionsPage = onDemand(
  "DetectionsPage",
  () => import("../features/detections/detections-page"),
);
const QueriesPage = onDemand("QueriesPage", () => import("../features/detections/queries-page"));
const FindingPage = onDemand("FindingPage", () => import("../features/findings/finding-page"));
const FindingsPage = onDemand("FindingsPage", () => import("../features/findings/findings-page"));
const WriteUpsPage = onDemand("WriteUpsPage", () => import("../features/findings/write-ups-page"));
const FollowUpsPage = onDemand(
  "FollowUpsPage",
  () => import("../features/follow-ups/follow-ups-page"),
);
const IncidentPage = onDemand("IncidentPage", () => import("../features/incident/incident-page"));
const AreaPage = onDemand("AreaPage", () => import("../features/learn/area-page"));
const LearnPage = onDemand("LearnPage", () => import("../features/learn/learn-page"));
const LessonPage = onDemand("LessonPage", () => import("../features/learn/lesson-page"));
const PathPage = onDemand("PathPage", () => import("../features/learn/path-page"));
const ReviewPage = onDemand("ReviewPage", () => import("../features/learn/review-page"));
const ReportsPage = onDemand("ReportsPage", () => import("../features/reports/reports-page"));
const TemplatePage = onDemand("TemplatePage", () => import("../features/reports/template-page"));
const ComparePage = onDemand("ComparePage", () => import("../features/scans/compare-page"));
const ScanPage = onDemand("ScanPage", () => import("../features/scans/scan-page"));
const ScansPage = onDemand("ScansPage", () => import("../features/scans/scans-page"));
const StyleGuidePage = onDemand(
  "StyleGuidePage",
  () => import("../features/style-guide/style-guide-page"),
);
const WorkLogPage = onDemand("WorkLogPage", () => import("../features/work-log/work-log-page"));

export function App() {
  return (
    <>
      <HandDrawn />
      <Screen />
    </>
  );
}

/** Decides between the setup screen, the unlock screen and the app itself. */
function Screen() {
  const vault = useVaultStatus();

  if (vault.isPending) {
    return null;
  }
  if (vault.isError) {
    return (
      <main className="mx-auto grid max-w-lg gap-4 px-5 py-20">
        <Problem>{messageOf(vault.error)}</Problem>
        <Button className="justify-self-start" onClick={() => vault.refetch()}>
          Try again
        </Button>
      </main>
    );
  }

  const { state, passphrase_min, version, file } = vault.data;
  switch (state) {
    case "new":
      return <SetUp passphraseMin={passphrase_min} />;
    case "locked":
      return <Unlock />;
    case "open":
      return (
        <Routes>
          <Route element={<Shell version={version} file={file} />}>
            <Route index element={<TodayPage />} />
            <Route path="work-log" element={<WorkLogPage />} />
            <Route path="follow-ups" element={<FollowUpsPage />} />
            <Route path="assessments" element={<AssessmentsPage />} />
            <Route path="assessments/:id" element={<AssessmentPage />} />
            <Route path="findings" element={<FindingsPage />} />
            <Route path="findings/write-ups" element={<WriteUpsPage />} />
            <Route path="findings/:id" element={<FindingPage />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="assets/:id" element={<AssetPage />} />
            <Route path="scans" element={<ScansPage />} />
            <Route path="scans/compare" element={<ComparePage />} />
            <Route path="scans/:id" element={<ScanPage />} />
            <Route path="cves" element={<CvesPage />} />
            <Route path="cves/:id" element={<CvePage />} />
            <Route path="attack" element={<AttackPage />} />
            <Route path="detections" element={<DetectionsPage />} />
            <Route path="detections/queries" element={<QueriesPage />} />
            <Route path="detections/:id" element={<DetectionPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="reports/templates/:key" element={<TemplatePage />} />
            <Route path="learn" element={<LearnPage />} />
            <Route path="learn/review" element={<ReviewPage />} />
            <Route path="learn/areas/:key" element={<AreaPage />} />
            <Route path="learn/paths/:key" element={<PathPage />} />
            <Route path="learn/:key" element={<LessonPage />} />
            <Route path="incident" element={<IncidentPage />} />
            <Route path="style-guide" element={<StyleGuidePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      );
  }
}
