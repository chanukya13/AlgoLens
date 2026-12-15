// Set public Firebase Web SDK identifiers in .env.local before starting Next.js.
// An incomplete configuration keeps authenticated routes locked.
export interface WebAuthConfig {apiKey:string;authDomain:string;projectId:string;appId:string}
export const firebaseConfig:WebAuthConfig={
 apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY??"",
 authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN??"",
 projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID??"",
 appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID??"",
};
export function isAuthConfigured(value:WebAuthConfig=firebaseConfig){
 return !!value.apiKey.trim()&&!!value.authDomain.trim()&&!!value.projectId.trim()&&!!value.appId.trim();
}
