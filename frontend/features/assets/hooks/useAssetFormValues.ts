"use client";

import { useState } from "react";
import {
  assetFormSelection,
  initialAssetFormValues,
  type AssetFormSource,
  type AssetFormValues,
} from "@/features/assets/lib/asset-form-values";

export function useAssetFormValues(source: AssetFormSource) {
  const [values, setValues] = useState(() => initialAssetFormValues(source));
  const selection = assetFormSelection(values, source);

  function setterFor<Field extends keyof AssetFormValues>(field: Field) {
    return (value: AssetFormValues[Field]) =>
      setValues((current) => ({ ...current, [field]: value }));
  }

  const setters = {
    setName: setterFor("name"),
    setAssetType: setterFor("assetType"),
    setEnvironment: setterFor("environment"),
    setExpiryDate: setterFor("expiryDate"),
    setProjectId: setterFor("projectId"),
    setOwnerId: setterFor("ownerId"),
    setServiceName: setterFor("serviceName"),
    setNotes: setterFor("notes"),
  };

  return { values, selection, setters };
}
