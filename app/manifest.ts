import type {MetadataRoute} from "next";
export default function manifest():MetadataRoute.Manifest{return {name:"CROP",short_name:"CROP",start_url:"/",display:"standalone",background_color:"#ffffff",theme_color:"#e84142",icons:[192,512].map(s=>({src:`/icon-${s}.png`,sizes:`${s}x${s}`,type:"image/png"}))}}
