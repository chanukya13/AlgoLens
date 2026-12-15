export const passwordRules=[
 {id:"length",label:"12–128 characters",test:(p:string)=>p.length>=12&&p.length<=128},
 {id:"upper",label:"At least one uppercase letter (A–Z)",test:(p:string)=>/[A-Z]/.test(p)},
 {id:"lower",label:"At least one lowercase letter (a–z)",test:(p:string)=>/[a-z]/.test(p)},
 {id:"number",label:"At least one digit (0–9)",test:(p:string)=>/[0-9]/.test(p)},
 {id:"symbol",label:"At least one special character (e.g. ! @ # $ % & *)",test:(p:string)=>[...p].some(c=>"^$*.[]{}()?!@#%&/\\,><':;|_~\"".includes(c))},
] as const;
export function normalizeGmail(value:string){return value.trim().toLowerCase();}
export function validGmail(email:string){
 const value=normalizeGmail(email);
 return value.length<=254&&/^[a-z0-9]+(?:[.+_-][a-z0-9]+)*@gmail\.com$/.test(value);
}
export function evaluatePassword(password:string){return passwordRules.map(r=>({id:r.id,label:r.label,met:r.test(password)}));}
export function validPassword(password:string){return passwordRules.every(r=>r.test(password));}
export function signupErrors(email:string,password:string){
 const errors:{email?:string;password?:string}={};
 if(!validGmail(email))errors.email="Enter a valid @gmail.com address.";
 if(!validPassword(password))errors.password="Your password must meet all five requirements.";
 return errors;
}
