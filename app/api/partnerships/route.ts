import {limited} from "../../../lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { admin } from "../../../lib/supabase/admin";

const schema=z.object({
  name:z.string().trim().min(2).max(100),
  email:z.string().trim().email().max(254),
  organization:z.string().trim().max(140).optional().default(""),
  role:z.string().trim().max(100).optional().default(""),
  type:z.string().trim().min(2).max(100),
  website:z.string().trim().max(300).optional().default(""),
  idea:z.string().trim().min(20).max(4000),
  consent:z.literal(true),
  websiteTrap:z.string().max(500).optional().default(""),
});

export async function POST(request:Request){const blocked=limited(request,"partners",5);if(blocked)return blocked;
  try{
    const body=await request.json();
    const parsed=schema.safeParse(body);
    if(!parsed.success)return NextResponse.json({error:"Please check the form fields and try again."},{status:400});
    const {websiteTrap,...submission}=parsed.data;
    if(websiteTrap)return NextResponse.json({ok:true},{status:200});
    const {error}=await admin().from("partnership_inquiries").insert({
      full_name:submission.name,
      email:submission.email.toLowerCase(),
      organization:submission.organization||null,
      role:submission.role||null,
      partnership_type:submission.type,
      website:submission.website||null,
      proposal:submission.idea,
      consent_at:new Date().toISOString(),
    });
    if(error)throw error;
    return NextResponse.json({ok:true},{status:201,headers:{"Cache-Control":"no-store"}});
  }catch(error){
    console.error("CROP partnership enquiry failed:",error);
    return NextResponse.json({error:"The partnership form is temporarily unavailable. Please try again later."},{status:503});
  }
}