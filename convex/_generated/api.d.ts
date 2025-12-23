/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as authorization from "../authorization.js";
import type * as categories from "../categories.js";
import type * as nominees from "../nominees.js";
import type * as rateLimit from "../rateLimit.js";
import type * as voters from "../voters.js";
import type * as votes from "../votes.js";
import type * as votingRounds from "../votingRounds.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  authorization: typeof authorization;
  categories: typeof categories;
  nominees: typeof nominees;
  rateLimit: typeof rateLimit;
  voters: typeof voters;
  votes: typeof votes;
  votingRounds: typeof votingRounds;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
