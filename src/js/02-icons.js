/* ---------- icons: one drawn set on a 24 grid, always in the color of the text around them ---------- */
const LN='fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const IC={
 check:`<svg viewBox="0 0 24 24" ${LN} stroke-width="3.2"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>`,
 cross:`<svg viewBox="0 0 24 24" ${LN} stroke-width="3.2"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
 close:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.600"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
 chev:`<svg class="go" viewBox="0 0 24 24" ${LN} stroke-width="3"><path d="M9 5l7 7-7 7"/></svg>`,
 mc:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><circle cx="5.500" cy="6" r="2.600" fill="currentColor"/><circle cx="5.500" cy="12" r="2.600"/><circle cx="5.500" cy="18" r="2.600"/><path d="M12 6h9M12 12h9M12 18h6"/></svg>`,
 id:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M4.500 15.500L15.800 4.200a2.300 2.300 0 013.200 0l.8.8a2.300 2.300 0 010 3.200L8.500 19.500 3.500 20.500z"/><path d="M13.500 6.500l4 4"/></svg>`,
 enum:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M3.500 5l1.700-1v5M3.300 14.200c.3-1.200 3-1.200 3 .3 0 1.300-3 2.200-3 4h3.200M11 6.500h10M11 16.500h10M11 11.500h6"/></svg>`,
 tf:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.400"><path d="M2.500 12.500l3 3 5.500-6.500M14.500 9l6.500 6.500M21 9l-6.500 6.500"/></svg>`,
 long:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><rect x="4.500" y="4.500" width="15" height="17" rx="2.500"/><path d="M9 4.500V3.800C9 2.800 9.800 2 10.800 2h2.400c1 0 1.800.8 1.800 1.800v.7a1.500 1.500 0 01-1.500 1.500h-3A1.500 1.500 0 019 4.500z" fill="currentColor"/><path d="M8.500 11h7M8.500 14.500h7M8.500 18h4"/></svg>`,
 miss:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M20.500 12a8.500 8.500 0 11-2.700-6.200M20.500 3v4.500H16"/><path d="M8.500 12.200l2.500 2.500 4.800-5.200"/></svg>`,
 cards:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><rect x="8" y="6.500" width="12.500" height="15" rx="2.500"/><path d="M15.800 3.200l-1-.4a2.300 2.300 0 00-1.600 0L4.600 5.900a2.300 2.300 0 00-1.400 3l2.300 6.300"/><path d="M11.500 14l2.200 2.200 3.500-4"/></svg>`,
 gear:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2"><circle cx="12" cy="12" r="3.200"/><path d="M19.400 15a1.700 1.700 0 00.3 1.800l.1.1a2 2 0 11-2.800 2.800l-.1-.1a1.700 1.700 0 00-1.800-.3 1.700 1.700 0 00-1 1.500V21a2 2 0 11-4 0v-.1a1.700 1.700 0 00-1.100-1.500 1.700 1.700 0 00-1.800.3l-.1.1a2 2 0 11-2.800-2.800l.1-.1a1.700 1.700 0 00.3-1.800 1.700 1.700 0 00-1.500-1H3a2 2 0 110-4h.1a1.700 1.700 0 001.500-1.100 1.700 1.700 0 00-.3-1.800l-.1-.1a2 2 0 112.800-2.800l.1.1a1.700 1.700 0 001.800.3H9a1.700 1.700 0 001-1.500V3a2 2 0 114 0v.1a1.700 1.700 0 001 1.500 1.700 1.700 0 001.800-.3l.1-.1a2 2 0 112.800 2.800l-.1.1a1.700 1.700 0 00-.3 1.800V9a1.700 1.700 0 001.500 1H21a2 2 0 110 4h-.1a1.700 1.700 0 00-1.500 1z"/></svg>`,
 page:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M6 2.500h8.500L19 7v12.500a2 2 0 01-2 2H7a2 2 0 01-2-2v-15a2 2 0 011-2z"/><path d="M14 2.500V7.500h5M8.500 12h7M8.500 16h7"/></svg>`,
 pen:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.400"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>`,
 undo:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.600"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/></svg>`,
 bell:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M6 10a6 6 0 0112 0c0 5 2 6 2 7H4c0-1 2-2 2-7z"/><path d="M10 20.500a2 2 0 004 0"/></svg>`,
 sound:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 010 6M18.300 6.200a8.200 8.200 0 010 11.600"/></svg>`,
 back:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.600"><path d="M9 14.500L4.500 10 9 5.500M4.500 10h9.500a5 5 0 010 10h-2.500"/></svg>`,
 dots:`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
 updown:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.600"><path d="M8 9.500L12 5.500l4 4M8 14.500l4 4 4-4"/></svg>`,
 music:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><path d="M9 18V5.500l10-2V16"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="16.500" cy="16" r="2.500" fill="currentColor"/></svg>`,
 buzz:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><rect x="7.500" y="3.500" width="9" height="17" rx="2.200"/><path d="M4 9v6M1.500 10.500v3M20 9v6M22.500 10.500v3"/></svg>`,
 lock:`<svg viewBox="0 0 24 24" ${LN} stroke-width="2.200"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 018 0v3"/></svg>`
};
