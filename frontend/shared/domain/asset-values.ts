import { isOneOf } from "./is-one-of.ts";
import {
  ASSET_TYPES,
  ENVIRONMENTS,
  type AssetType,
  type Environment,
} from "../types/certwatch.ts";

export function parseAssetType(value: string, fallback: AssetType): AssetType {
  if (isAssetType(value)) {
    return value;
  }
  return fallback;
}

export function parseEnvironment(value: string, fallback: Environment): Environment {
  if (isEnvironment(value)) {
    return value;
  }
  return fallback;
}

export function isAssetType(value: string): value is AssetType {
  return isOneOf(ASSET_TYPES, value);
}

export function isEnvironment(value: string): value is Environment {
  return isOneOf(ENVIRONMENTS, value);
}
