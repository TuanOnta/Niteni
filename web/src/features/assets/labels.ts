import type { AssetKind, Exposure } from "../../api/types";

export const KIND_LABEL: Record<AssetKind, string> = {
  host: "Host",
  domain: "Domain",
  application: "Application",
  other: "Other",
};

export const EXPOSURE_LABEL: Record<Exposure, string> = {
  internet: "Internet",
  internal: "Internal only",
  unknown: "Not checked",
};
