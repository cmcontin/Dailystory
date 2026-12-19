"use client"
import {useEffect} from "react"
export default function Home(){useEffect(()=>{if(!document.querySelector("#leaf")){let s=document.createElement("script");s.id="leaf";s.src="/leaf.js";document.body.append(s)}},[]);return <main id="root"/>}
