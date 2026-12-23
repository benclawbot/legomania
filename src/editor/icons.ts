import type {BlockCode} from '../core/contracts';
// Original single-ink blueprint symbols, built from a 24-unit snap grid.
const paths:Record<BlockCode,string>={
 ST:'M4 20V4h12l-2 4 2 3H4', FN:'M4 20V4h14v8H4m4-8v8m5-8v8M4 8h14',
 S:'M8 21V3m8 18V3m-4 0v4m0 3v4m0 3v4',L:'M8 21v-6a6 6 0 0 0-6-6m14 12v-6A14 14 0 0 0 2 1',R:'M8 21v-6A14 14 0 0 1 22 1m-6 20v-6a6 6 0 0 1 6-6',
 BL:'M9 21v-6a7 7 0 0 0-7-7m15 13v-6A15 15 0 0 0 2 0m17 11 2-3m-5-3 2-2',BR:'M7 21v-6A15 15 0 0 1 22 0m-7 21v-6a7 7 0 0 1 7-7M5 11L3 8m5-3L6 3',
 RU:'M2 18h5L21 5v13Zm12-8 5 0V5',RD:'M2 5l14 13h5M2 5v13h12m2-6v6h-6', CK:'M3 20V5h18v15M6 9h12M8 5v4m7-4v4',
 BOOST:'M3 18l6-6-6-6m6 12 6-6-6-6m6 12 6-6-6-6',
 J1:'M1 18h3l5-7m6 7h7M8 9q4-5 8-1',J2:'M1 18h3l5-7m8 7h5M7 9q6-8 12-1',J3:'M1 18h3l5-7m11 7h3M6 9q7-10 15-1',SPRING:'M5 21h14M7 19l10-4-10-3 10-4M5 6h14m-7-1V1',
 LOOP:'M1 20h11a8 8 0 1 0-8-8q0 8 11 8h8',CORK:'M1 17c2-18 11-18 11-6s-9 12-6 4S20 0 23 8',WALL:'M2 19h8q11 0 11-13V2m-4 0v4q0 9-8 9H2',
 CAN:'M3 12l12-9 5 6-12 10Zm3 8a2 2 0 1 0 0 .01M18 3l3-2',FAN:'M12 13c-9-1-10-7-6-7s6 4 6 7c-1-9 4-12 7-9s-1 8-7 9c8-2 11 3 7 6s-8-1-7-6Zm0 1v6',SOAP:'M2 17q4-10 10-5l7 3q2 4-2 5H5Zm14-10a2 2 0 1 0 0-.1M10 5h1',JAM:'M5 7h14v13H5Zm0-4h14v4H5Zm3 11q2-3 4 0t4 0',
 LOG:'M4 12l12-7q3-1 5 3t-1 6L8 21M3 13q3-4 6 1t-1 7q-3 2-5-2t0-6Zm9-2 6-3',HAMMER:'M10 13l-7 8m5-13 7-6 7 8-7 6Z',CHOMP:'M2 5l15 2 5 5-5 1-3-2-3 2-7-1Zm1 15 14-1 4-4-5 1-3-2-4 2-6-1',DUCK:'M2 14q4 2 8 0-2-8 4-9 5 0 5 5l4 2-5 1q1 6-5 7-9 2-11-6Z',TOAST:'M3 13h17v8H3Zm4-2V7q-4-4 0-5h9q4 1 0 5v4m4 3h3',BRK:'M2 5h20v15H2Zm0 7h20M9 5v7m6 0v8'};
export const inkPath=(c:BlockCode)=>paths[c];
export const icon=(c:BlockCode)=>'<svg class="lm-glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[c]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
