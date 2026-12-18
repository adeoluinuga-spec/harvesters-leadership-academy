'use client'
import {useState} from 'react'
export default function Issue(){
const [code,set]=useState(''),[error,fail]=useState(false)
return <><button className="rounded bg-black p-3 text-white" onClick={async()=>{set('');fail(false);try{const r=await fetch('/api/smallgroups',{method:'POST',body:JSON.stringify({action:'issue'})});if(!r.ok)throw Error();set((await r.json()).code)}catch{fail(true)}}}>Create a five-minute code</button>{error&&<p role="alert">Check your sign-in and pilot eligibility or try again later.</p>}{code&&<label className="block">Copy this code into Smallgroups within five minutes<textarea className="w-full border p-3" readOnly value={code} onFocus={e=>e.target.select()}/></label>}</>}
