import { DefaultSession } from "next-auth";
declare module "next-auth"{
    interface Session{
        user:{
            role:string;
            id:string;
            facilityId?:string;
            facilityType?:string;
        } & DefaultSession["user"];
    }

    interface User{
        role: string;
        facilityId?: string;
        facilityType?: string;
    }
}