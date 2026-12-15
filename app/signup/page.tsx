import { AuthPage } from "@/components/account/auth-page";
import type { Metadata } from "next";
export const metadata:Metadata={title:"Signup"};
export default function Page(){return <AuthPage mode="signup"/>;}
