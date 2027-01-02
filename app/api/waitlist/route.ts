import {limited} from "../../../lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { admin } from "../../../lib/supabase/admin";
const schema=z.object({email:z.string().trim().email().max(254)});
export async function POST(request:Request){const blocked=limited(request,"waitlist",5);if(blocked)return blocked;try{const body=await request.json();const parsed=schema.safeParse(body);if(!parsed.success)return NextResponse.json({error:"Enter a valid email address."},{status:400});const email=parsed.data.email.toLowerCase();const {error}=await admin().from("waitlist").upsert({email},{onConflict:"email",ignoreDuplicates:true});if(error)throw error;return NextResponse.json({ok:true},{status:200,headers:{"Cache-Control":"no-store"}});}catch(error){console.error("CROP waitlist signup failed:",error);return NextResponse.json({error:"Waitlist is not configured yet. Please try again later."},{status:503});}}