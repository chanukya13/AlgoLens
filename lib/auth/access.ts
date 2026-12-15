import { topics } from "../algorithms/topics.ts";
import { validGmail } from "./validation.ts";
import type { Identity } from "./firebase-service.ts";

// Only link back to a route published by this static export.
const destinations = new Set([
  "/", "/algorithms/", "/playground/", "/problems/", "/debug/", "/what-if/", "/practice/", "/mastery/", "/misconceptions/",
  ...topics.flatMap(topic => topic.models.flatMap(model => ["/algorithms/" + model + "/", "/problems/" + model + "/"])),
]);

export function safeDestination(path: string | null): string {
  if (!path) return "/";
  const canonical = path.endsWith("/") ? path : path + "/";
  return destinations.has(canonical) ? canonical : "/";
}

export function signInLink(mode:"login"|"signup", target:string) {
  const path = safeDestination(target);
  return "/" + mode + "/" + (path === "/" ? "" : "?next=" + encodeURIComponent(path));
}

export function authRoute(path:string) {
  const route = path.replace(/\/$/,"");
  if (route === "/login") return "login";
  if (route === "/signup") return "signup";
  if (route === "/account") return "account";
  return null;
}

export function signedInProfile(identity:Identity|null) {
  return identity?.uid && validGmail(identity.email) ? identity.uid : null;
}

type Session = {ready:boolean;configured:boolean;error:string;identity:Identity|null};

export function resolveAccess(path:string, session:Session) {
  const mode=authRoute(path);
  if (!session.ready) return {screen:"restoring"} as const;
  const profile=session.configured&&!session.error?signedInProfile(session.identity):null;
  if (!profile) return {screen:mode==="signup"?"signup":"login",destination:safeDestination(path)} as const;
  if (mode==="login"||mode==="signup") return {screen:"returning"} as const;
  return {screen:"workspace",profile} as const;
}
