import React from 'react';
export function BrandMark({ size = 38 }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="12" fill="#C5F36B"/>
    <path d="M27.5 12.5a10 10 0 1 0 0 15" stroke="#16343A" strokeWidth="3.6" strokeLinecap="round"/>
    <path d="M27 16l-7 4 7 4M20 20h10" stroke="#16343A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
export function CampusArt({ className = '' }) {
  return <svg className={className} viewBox="0 0 600 300" fill="none" aria-hidden="true">
    <defs>
      <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#81B3A8" opacity=".35"/></pattern>
      <linearGradient id="building" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#4E8C83"/><stop offset="1" stopColor="#32665F"/></linearGradient>
    </defs>
    <circle cx="380" cy="133" r="113" fill="#79AA87" opacity=".17"/>
    <circle cx="380" cy="133" r="112" stroke="#88B59B" strokeOpacity=".45"/>
    <path d="M215 31h330v190H215z" fill="url(#dots)" opacity=".6"/>
    <path d="M75 250c80-15 136-21 217-17 120 6 200 5 292 29" stroke="#75A89C" strokeOpacity=".55"/>
    <path d="M55 266c109-17 199-22 293-14 96 8 159 11 234 25" stroke="#75A89C" strokeOpacity=".35"/>
    <g stroke="#82B5A5" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M131 228l97-26 255 20 53 26-113 31-268-26z" fill="#24544F"/>
      <path d="M168 221v-68l89-25v82z" fill="#396F66"/>
      <path d="M257 128l67 12v78l-67-8z" fill="#2A5C56"/>
      <path d="M162 153l94-30 74 15-3 8-71-14-92 28z" fill="#60978A"/>
      <path d="M389 218v-86l82 12 31 21v72z" fill="#356C64"/>
      <path d="M471 144l31 21v72l-31-14z" fill="#285951"/>
      <path d="M383 130l89 11 37 23-7 5-34-21-85-12z" fill="#5B9083"/>
      <path d="M249 217v-83l123-31 48 22v109l-120 31z" fill="url(#building)"/>
      <path d="M372 103l48 22v109l-48-21z" fill="#2A5C55"/>
      <path d="M243 132l129-35 55 25-6 8-50-23-126 33z" fill="#669B8C"/>
      <path d="M299 258v-46l32-9v46" fill="#214D48"/>
      <path d="M305 256v-38l20-6v40m-10-37v40" stroke="#8DB7A0"/>
      <path d="M285 262l51-14 14 5-52 16zM277 268l66-18 11 5-66 20z" fill="#669282"/>
      <path d="M293 119V69l41-12 24 12v43l-41 12z" fill="#4D8376"/>
      <path d="M334 57l24 12v43l-24-10z" fill="#2A5C55"/>
      <path d="M286 69l48-16 31 15-6 5-26-12-42 14z" fill="#75A18B"/>
      <path d="M300 57l32-22 22 26-21-8z" fill="#67998A"/>
      <path d="M300 57l33-12 21 16-21-8z" fill="#426F65"/>
      <path d="M328 37V24" stroke="#A1C7A5"/>
      <path d="M328 24l17 5-17 6z" fill="#C5F36B" stroke="#C5F36B"/>
      <circle cx="313" cy="87" r="10" fill="#D4E9B0" stroke="#8DB49A"/>
      <path d="M313 80v7l5 3" stroke="#365F52" strokeWidth="2"/>
      {Array.from({length: 4}, (_,i) => <g key={'main'+i} transform={'translate('+(256+i*27)+' '+(150-i*7)+' )'}><path d="M0 17V4q7-10 14-4v13z" fill="#C0D49A"/><path d="M7 0v15" stroke="#518074"/></g>)}
      {Array.from({length: 2}, (_,i) => <g key={'low'+i} transform={'translate('+(257+i*89)+' '+(190-i*22)+' )'}><path d="M0 17V3q7-9 14-4v14z" fill="#A9C795"/></g>)}
      {Array.from({length: 3}, (_,i) => <g key={'left'+i} transform={'translate('+(175+i*25)+' '+(171-i*7)+' )'}><path d="M0 19V3l14-4v16z" fill="#B0CA99"/><path d="M7 1v16" stroke="#518074"/></g>)}
      {Array.from({length: 2}, (_,i) => <g key={'right'+i} transform={'translate('+(429+i*24)+' '+(155+i*4)+' )'}><path d="M0 18V0l13 3v18z" fill="#B0CA99"/></g>)}
      <path d="M381 131l29 13m-29 12 29 13m-29 12 29 13" stroke="#649489"/>
      <path d="M106 232v-36m-8 37 8-8 10 7" stroke="#84AC93"/>
      <path d="M106 166c-10 9-18 19-18 30 0 10 8 17 18 17 12 0 20-8 20-18 0-11-10-22-20-29z" fill="#4C8371"/>
      <path d="M518 248v-37m-9 37 9-7 9 8" stroke="#84AC93"/>
      <path d="M518 182c-12 9-20 22-20 32 0 11 9 18 20 18s21-8 21-19c0-12-10-22-21-31z" fill="#4C8371"/>
    </g>
    <g fill="#C5F36B"><circle cx="160" cy="76" r="3"/><circle cx="545" cy="92" r="2.5"/></g>
    <path d="M186 92v12m-6-6h12M530 52v10m-5-5h10" stroke="#B8DF91" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>;
}