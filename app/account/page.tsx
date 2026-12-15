import { AuthPage } from "@/components/account/auth-page";
import type { Metadata } from "next";
export const metadata:Metadata={title:"Account"};
export default function Page(){return <AuthPage mode="account"/>;}
