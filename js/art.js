// 所有圖示與俯視圖都用 SVG 字串畫，沒有外部圖片。
export const I = {
fish:'<path d="M3 12c4-6 11-6 15-1l4-4v10l-4-4c-4 5-11 5-15-1z" fill="#6db3c6"/><circle cx="8" cy="11" r="1.3" fill="#12344a"/><path d="M12 8.5c1.6 2 1.6 5 0 7" stroke="#3f8298" stroke-width="1.4" fill="none"/>',
cloth:'<rect x="3" y="7" width="15" height="11" rx="2.5" fill="#d95f7c"/><path d="M3 11h15M3 14.5h15" stroke="#f6b9c6" stroke-width="1.5"/><ellipse cx="18" cy="12.500" rx="3.200" ry="5.500" fill="#f08ba2"/><ellipse cx="18" cy="12.500" rx="1.200" ry="2.200" fill="#a63e58"/>',
wood:'<rect x="2" y="12" width="16" height="7" rx="3.500" fill="#9a6338"/><circle cx="18" cy="15.500" r="3.500" fill="#eac68f"/><circle cx="18" cy="15.500" r="1.400" fill="#b98450"/><rect x="4" y="5" width="14" height="7" rx="3.500" fill="#b2773f"/><circle cx="18" cy="8.500" r="3.500" fill="#f3d6a4"/><circle cx="18" cy="8.500" r="1.400" fill="#b98450"/>',
furn:'<path d="M6 3h3v18H6zM15 13h3v8h-3z" fill="#9a6338"/><rect x="6" y="11.500" width="12.500" height="3.400" rx="1.200" fill="#d3954f"/><rect x="6" y="4" width="3" height="8" fill="#d3954f"/>',

veg:'<path d="M12 9c5 0 5 12 0 13-5-1-5-13 0-13z" fill="#f08a3c"/><path d="M9.500 13h3M11 17h3" stroke="#c9641c" stroke-width="1.300"/><path d="M12 10C7 9 6 4 8 2c2 1 3 3 4 7 0-5 1-7 3-7.500 2 2 1 6.500-3 8.500z" fill="#4f9a43"/>',
bread:'<path d="M2.500 13c0-6 4-8 9.500-8s9.500 2 9.500 8c0 4-2 6-9.500 6s-9.500-2-9.500-6z" fill="#d18b3f"/><path d="M4 12c0-4 3-5.500 8-5.500s8 1.500 8 5.500" fill="#e9b061"/><path d="M8 8l1.500 4M12 7.500l1.500 4M16 8l1.500 4" stroke="#fff0cf" stroke-width="1.600" stroke-linecap="round"/>',
shirt:'<path d="M8 3L2 7l2.500 4.500L7 10v11h10V10l2.500 1.500L22 7l-6-4c-1 2.500-7 2.500-8 0z" fill="#8a62a8"/><path d="M8 3c1 2.500 7 2.500 8 0" stroke="#d9bff0" stroke-width="1.600" fill="none"/><path d="M12 7v14" stroke="#6b4688" stroke-width="1.200"/>',
pot:'<path d="M8 3h8v3c4 2 5 5 5 8 0 5-4 7.500-9 7.500S3 19 3 14c0-3 1-6 5-8z" fill="#cf7d45"/><path d="M4 11.500h16" stroke="#fff0cf" stroke-width="2.200" stroke-dasharray="2.500 1.800"/><rect x="7" y="2.500" width="10" height="2.600" rx="1.300" fill="#a65a2a"/>',
beer:'<path d="M16 9h3.500c2.500 0 2.500 8 0 8H16" stroke="#b97508" stroke-width="2.200" fill="none"/><rect x="5" y="7" width="12" height="14" rx="2" fill="#f0a92e"/><path d="M8.500 11v7M12.500 11v7" stroke="#c97d10" stroke-width="1.600" stroke-linecap="round"/><path d="M4 8c-1-4 3-5 4.500-3.500C10 1.500 14 2 14.500 4.500 17.500 3.500 19 6.500 17.500 9H5z" fill="#fff"/><path d="M4 8c-1-4 3-5 4.500-3.500C10 1.500 14 2 14.500 4.500 17.500 3.500 19 6.500 17.500 9H5z" fill="none" stroke="#c8d4da" stroke-width=".8"/>',
cheese:'<path d="M2 14L15 4c4 1 7 5 7 10z" fill="#ffdf7a"/><path d="M2 14h20v6H2z" fill="#f2b632"/><circle cx="8" cy="17" r="1.500" fill="#c98a12"/><circle cx="15" cy="16.500" r="1.900" fill="#c98a12"/><circle cx="14" cy="10" r="1.500" fill="#e0a52a"/>',
wine:'<path d="M9.500 2h5v6c3 2 3.500 4 3.500 6v7c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1v-7c0-2 .5-4 3.500-6z" fill="#7a2440"/><rect x="6" y="13" width="12" height="5.500" fill="#fff0cf"/><rect x="9.500" y="2" width="5" height="3" fill="#d95f7c"/>',
spice:'<path d="M4 12h16c0 5-3 9-8 9s-8-4-8-9z" fill="#3b82b5"/><path d="M5 12c1-5 4-8 7-8s6 3 7 8z" fill="#e2574c"/><circle cx="10" cy="9" r="1" fill="#ffcf4a"/><circle cx="13.500" cy="7.500" r="1" fill="#ffcf4a"/><circle cx="14.500" cy="10.300" r="1" fill="#ffcf4a"/><path d="M4 12h16" stroke="#17324a" stroke-width="1.600"/>',
stone:'<path d="M3 17l3-8 6-3 7 3 3 8-4 4H6z" fill="#a9a89e"/><path d="M6 9l6-3 7 3-6 3z" fill="#d6d3c8"/><path d="M13 12l6-3 3 8-4 4z" fill="#85847b"/>',
brick:'<rect x="2" y="13" width="9.500" height="6.500" rx="1" fill="#c9553b"/><rect x="12.500" y="13" width="9.500" height="6.500" rx="1" fill="#b5432b"/><rect x="7" y="5.500" width="10" height="6.500" rx="1" fill="#df6f52"/>',
tool:'<rect x="10.700" y="8" width="3.400" height="14" rx="1.600" fill="#a86b41"/><path d="M4 4h12c3 0 5 2 5.500 5-2-1.500-3.500-1.500-5.500-1V10H8V8H4z" fill="#6f7f8a"/>',
glass:'<rect x="4" y="3" width="16" height="18" rx="1.500" fill="#9fdce6"/><path d="M7 14l7-9M10 18l8-10.500" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="4" y="3" width="16" height="18" rx="1.500" fill="none" stroke="#4f9fb0" stroke-width="1.800"/>',
wheat:'<path d="M12 22V8" stroke="#b98420" stroke-width="1.800"/><g fill="#efbf3f"><ellipse cx="12" cy="4.500" rx="2.200" ry="3.400"/><ellipse cx="8" cy="8.500" rx="2" ry="3.300" transform="rotate(-35 8 8.500)"/><ellipse cx="16" cy="8.500" rx="2" ry="3.300" transform="rotate(35 16 8.500)"/><ellipse cx="8" cy="13.500" rx="2" ry="3.300" transform="rotate(-35 8 13.500)"/><ellipse cx="16" cy="13.500" rx="2" ry="3.300" transform="rotate(35 16 13.500)"/></g>',
wool:'<g fill="#dfe5e8"><circle cx="8" cy="10" r="5"/><circle cx="15" cy="9" r="5.300"/><circle cx="17.500" cy="14.500" r="4.500"/><circle cx="7" cy="15.500" r="4.700"/><circle cx="12.500" cy="16.500" r="5"/></g><path d="M8 11c2-3 6-2 6 1s-4 3-4 1M14 16c1 2 4 1 4-1" stroke="#9fb0b8" stroke-width="1.500" fill="none" stroke-linecap="round"/>',
clay:'<path d="M2 19c0-4 3-5 4-8 1.500-4 6-6 9-3 2 2 2 4 4 6 2 1.500 3 3 3 5z" fill="#b5764c"/><path d="M8 11c1.500-2.500 4-3.500 6-1.500" stroke="#dba57c" stroke-width="2" fill="none" stroke-linecap="round"/>',
iron:'<path d="M5 13h10l3 7H2z" fill="#6f7f8a"/><path d="M5 13h10l1 2.400H4z" fill="#a5b3bc"/><path d="M11 5h8l3 7h-6l-1-1.500H9z" fill="#5a6974"/><path d="M11 5h8l1 2.400H10z" fill="#93a3ad"/>',
coin:'<circle cx="12" cy="12" r="9" fill="#e09a1b"/><circle cx="12" cy="11.300" r="8" fill="#ffcf4a"/><path d="M12 6.500v9.600M9 9.500c0-2.500 6-2.500 6 0" stroke="#b97508" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M8 12.500c.3 4.400 7.700 4.400 8 0" stroke="#b97508" stroke-width="1.700" fill="none" stroke-linecap="round"/>',
pop:'<circle cx="8" cy="8" r="3.600" fill="#ffd9ae"/><path d="M1.500 20c0-9 13-9 13 0z" fill="#e2574c"/><circle cx="17" cy="9.500" r="3" fill="#f2c39b"/><path d="M12.500 20c0-7 9.500-7 9.500 0z" fill="#3b82b5"/>',
happy:'<circle cx="12" cy="12" r="9.500" fill="#7ccb6b"/><circle cx="8.700" cy="10" r="1.400" fill="#1d4a2a"/><circle cx="15.300" cy="10" r="1.400" fill="#1d4a2a"/><path d="M7.500 14c2 3.500 7 3.500 9 0" stroke="#1d4a2a" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
sad:'<circle cx="12" cy="12" r="9.500" fill="#ff9a7a"/><circle cx="8.700" cy="10" r="1.400" fill="#5a1d10"/><circle cx="15.300" cy="10" r="1.400" fill="#5a1d10"/><path d="M7.500 16.500c2-3.500 7-3.500 9 0" stroke="#5a1d10" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
town:'<path d="M3 12l6-6 6 6v8H3z" fill="currentColor"/><path d="M12 8l4-4 6 6v10h-5v-9z" fill="currentColor" opacity=".6"/>',
build:'<path d="M4 4h9l3 3-2.500 2.500L12 8H4z" fill="currentColor"/><rect x="7.500" y="8" width="3.400" height="13" rx="1.200" fill="currentColor" opacity=".7"/>',
sail:'<path d="M12 2v13H4zM13.500 5v10H20z" fill="currentColor"/><path d="M2.500 16.500h19L18.500 21h-13z" fill="currentColor" opacity=".75"/>',
box:'<path d="M3 9l9-5 9 5v11H3z" fill="currentColor" opacity=".6"/><rect x="7" y="11" width="10" height="9" fill="currentColor"/>',
flag:'<path d="M5 3v18" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M6 4h13l-3 4 3 4H6z" fill="currentColor"/>',
bell:'<path d="M12 3L22 20H2z" fill="#ffcf4a"/><path d="M12 9v5" stroke="#5a2a00" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="17" r="1.200" fill="#5a2a00"/>'};

Object.assign(I, {
  flour: '<path d="M6 7c-4 5-4 13 0 14h12c4-1 4-9 0-14z" fill="#f3e6c8"/><path d="M6 7c-4 5-4 13 0 14h12c4-1 4-9 0-14z" fill="none" stroke="#c9b27e" stroke-width="1.400"/><path d="M7 3h10l-1.500 4h-7z" fill="#fff8e6" stroke="#c9b27e" stroke-width="1.400"/><path d="M6.500 7h11" stroke="#a86b41" stroke-width="2"/><path d="M12 11v7M9.500 12.500l2.500 2M14.500 12.500l-2.500 2" stroke="#d9a933" stroke-width="1.600" stroke-linecap="round"/>',
  barrel: '<path d="M6 3h12c3 6 3 12 0 18H6C3 15 3 9 6 3z" fill="#b2773f"/><path d="M9 3c-1.500 6-1.500 12 0 18M15 3c1.500 6 1.500 12 0 18" stroke="#8a5a30" stroke-width="1.200" fill="none"/><path d="M4.800 7.500h14.400M4.800 16.500h14.400" stroke="#5a6974" stroke-width="2.200"/>',
  ore: '<path d="M3 18l3-9 7-3 7 4 1 8-4 3H6z" fill="#7b6f68"/><path d="M6 9l7-3 7 4-6 3z" fill="#9b8f86"/><path d="M8 12l3 1-1 3-3-1zM14 14l3-1 1 3-3 1zM11 18l2-1 1 2-2 1z" fill="#d9793f"/><path d="M8 12l3 1-.5 1zM14 14l3-1-.5 1z" fill="#f3b07c"/>',
  sand: '<path d="M2 20c2-7 6-13 10-13s8 6 10 13z" fill="#ecd08a"/><path d="M12 7c-2 4-1 8 2 13h8c-2-7-6-13-10-13z" fill="#d9b566"/><circle cx="8" cy="15" r="1" fill="#b98f42"/><circle cx="11" cy="12" r=".9" fill="#b98f42"/><circle cx="7" cy="18" r=".9" fill="#b98f42"/><circle cx="15.500" cy="16" r="1" fill="#a87d34"/>',
  milk: '<path d="M8.500 2.500h7v4l2.500 4V20c0 1-.7 1.500-1.500 1.500h-9C6.700 21.500 6 21 6 20v-9.500l2.500-4z" fill="#fff" stroke="#8fb3c7" stroke-width="1.500"/><path d="M6.700 12.500h10.600V20c0 .5-.3.800-.8.800h-9c-.5 0-.8-.3-.8-.8z" fill="#d6ecf7"/><rect x="8" y="2" width="8" height="2.800" rx="1" fill="#3b82b5"/>',
  grape: '<path d="M12 7c0-3 1-4 3-5" stroke="#7a5036" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M12 6c3-3 7-2 8 0-2 2-5 2.500-8 0z" fill="#5d9e3c"/><g fill="#7d4a9e"><circle cx="7.500" cy="10" r="3"/><circle cx="12.500" cy="10" r="3"/><circle cx="17" cy="10.500" r="2.800"/><circle cx="10" cy="14.500" r="3"/><circle cx="14.800" cy="14.500" r="3"/><circle cx="12.300" cy="19" r="3"/></g><g fill="#b98ad4"><circle cx="6.700" cy="9" r=".9"/><circle cx="11.700" cy="9" r=".9"/><circle cx="9.200" cy="13.500" r=".9"/><circle cx="14" cy="13.500" r=".9"/></g>',
  hide: '<path d="M5 3l4 2h6l4-2 1 5-2.500 3 .5 5 3 4-4 1.500-3-2h-4l-3 2L3 20l3-4 .5-5L4 8z" fill="#b5764c"/><path d="M9 8h6l-.5 8h-5z" fill="#d6a077"/>',
  shoe: '<path d="M4 4h8v7c3 2 9 2 10 6v2H4z" fill="#8a4f2e"/><path d="M4 19h18v2.500H4z" fill="#4a2c1c"/><path d="M11 9h-3M12 12H9" stroke="#f0cfa5" stroke-width="1.600" stroke-linecap="round"/><rect x="3.500" y="3" width="9" height="3" rx="1" fill="#b5764c"/>',
  candle: '<path d="M12 1.500c2.500 3 2.800 6.500 0 7.500-2.800-1-2.500-4.500 0-7.500z" fill="#ff9d2e"/><path d="M12 4.500c1 1.500 1 3.200 0 3.800-1-.6-1-2.300 0-3.800z" fill="#ffe08a"/><path d="M12 8v3" stroke="#4a3528" stroke-width="1.400"/><rect x="8.500" y="10.500" width="7" height="9" rx="1.200" fill="#fff3d0" stroke="#d9bd85" stroke-width="1"/><path d="M4 19.500h16l-2 3H6z" fill="#b97508"/>',
  lamp: '<path d="M9 3.500a3 3 0 016 0" stroke="#33485a" stroke-width="1.800" fill="none"/><path d="M7 6.500l2-2.500h6l2 2.500z" fill="#33485a"/><path d="M8 7h8l1.500 10h-11z" fill="#ffe9a8" stroke="#33485a" stroke-width="1.300"/><path d="M12 9.500c2 2.500 2 5 0 6-2-1-2-3.500 0-6z" fill="#ff9d2e"/><rect x="5.500" y="17" width="13" height="4" rx="1.500" fill="#33485a"/>',
  med: '<path d="M9 2.500h6V7l3 3.500V20c0 1-.8 1.800-1.800 1.800H7.800C6.800 21.800 6 21 6 20v-9.500L9 7z" fill="#8fd0b4" stroke="#3f8f5a" stroke-width="1.300"/><rect x="8.300" y="2" width="7.400" height="2.600" rx="1" fill="#a86b41"/><rect x="7.500" y="11.500" width="9" height="7.500" rx="1" fill="#fff"/><path d="M12 12.800v5M9.500 15.300h5" stroke="#c23a22" stroke-width="1.800"/>',
});
export const ic = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
I.storm = '<path d="M6 14a4.500 4.500 0 010-9 6 6 0 0111-1 5 5 0 011 10z" fill="#8aa0ae"/><path d="M8 16l-2 5M13 16l-2 5M18 16l-2 5" stroke="#3b82b5" stroke-width="2.200" stroke-linecap="round"/>';
I.sun = '<circle cx="12" cy="12" r="5" fill="#f0a92e"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#f0a92e" stroke-width="2.400" stroke-linecap="round"/>';
I.spring = '<g fill="#f7a8c0"><circle cx="12" cy="6" r="4"/><circle cx="6.300" cy="10.200" r="4"/><circle cx="17.700" cy="10.200" r="4"/><circle cx="8.500" cy="17" r="4"/><circle cx="15.500" cy="17" r="4"/></g><circle cx="12" cy="12" r="3.200" fill="#ffcf4a"/>';
I.autumn = '<path d="M12 2l2.500 5 4.500-1.500-1 5 4 2.500-5 2 .5 4-5-1.500L12 22l-.5-4.500-5 1.500.5-4-5-2 4-2.500-1-5L9.500 7z" fill="#e0752f"/><path d="M12 8v13" stroke="#9a4312" stroke-width="1.600" stroke-linecap="round"/>';
I.snow = '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500" stroke="#4fa3c7" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
I.fog = '<path d="M3 7h13M7 11.500h14M3 16h12M9 20h11" stroke="#8aa0ae" stroke-width="2.600" stroke-linecap="round"/>';
I.fire = '<path d="M12 2c1 4 7 6 7 12.500C19 19 16 22 12 22s-7-3-7-7.500C5 11 7.500 9.500 8 6.500c1.500.7 2.300 2 2.500 3.500C12 8 12.500 5 12 2z" fill="#e2572b"/><path d="M12 11c.7 2.300 3.500 3.300 3.500 6.500 0 2.300-1.500 3.700-3.500 3.700s-3.500-1.400-3.500-3.700c0-2 1.300-2.500 1.700-4 .8.400 1.200 1 1.300 1.600.500-1 .7-2.500.5-4.100z" fill="#ffcf4a"/>';
I.sick = '<rect x="3" y="3" width="18" height="18" rx="5" fill="#3f8f5a"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>';
I.point = '<path d="M12 1.800l3.100 6.500 7.100 1-5.200 4.900 1.300 7.100L12 17.900l-6.300 3.400L7 14.200 1.800 9.300l7.100-1z" fill="#ffcf4a" stroke="#e09a1b" stroke-width="1.500" stroke-linejoin="round"/>';
I.cart = '<path d="M2 6h4l2 8h11" stroke="#7a5036" stroke-width="2.200" fill="none" stroke-linecap="round"/><rect x="8" y="6" width="6.500" height="7" fill="#cf9c66" stroke="#7a5036"/><rect x="14.500" y="8" width="5" height="5" fill="#e2b67f" stroke="#7a5036"/><circle cx="10" cy="18.500" r="2.600" fill="#17324a"/><circle cx="17" cy="18.500" r="2.600" fill="#17324a"/>';
I.order = '<rect x="4" y="3" width="16" height="18" rx="2" fill="#fff0cf"/><path d="M7.500 8h9M7.500 12h9M7.500 16h5" stroke="#a86b41" stroke-width="1.800" stroke-linecap="round"/><circle cx="18" cy="18" r="4" fill="#c23a22"/>';
I.star = '<path d="M7 2h10l-3 7h-4z" fill="#3b82b5"/><circle cx="12" cy="15" r="7" fill="#e09a1b"/><circle cx="12" cy="14.500" r="6" fill="#ffcf4a"/><path d="M12 10.500l1.300 2.600 2.900.4-2.100 2 .5 2.900-2.600-1.400-2.600 1.400.5-2.900-2.100-2 2.900-.4z" fill="#b97508"/>';
I.heart = '<path d="M12 21C2 14 2 9 3.500 6.500 6 3 10.500 4 12 7.500 13.500 4 18 3 20.500 6.500 22 9 22 14 12 21z" fill="currentColor"/>';
I.pirate = '<rect x="2" y="4" width="20" height="16" rx="2" fill="#17324a"/><circle cx="12" cy="10.500" r="4.200" fill="#fff"/><rect x="9.800" y="13" width="4.400" height="3" rx="1" fill="#fff"/><circle cx="10.500" cy="10.500" r="1.200" fill="#17324a"/><circle cx="13.500" cy="10.500" r="1.200" fill="#17324a"/><path d="M5 17l3-1.500M19 17l-3-1.500" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>';
I.gear = '<path d="M12 2l2 3 3.500-.8.8 3.500L21.500 10v4l-3.200 2-.8 3.700-3.500-.7-2 3-2-3-3.500.7-.8-3.700L2.500 14v-4l3.200-2.300.8-3.500L10 5z" fill="currentColor"/><circle cx="12" cy="12" r="3.600" fill="#17324a"/>';
I.pause = '<rect x="6" y="4" width="4.500" height="16" rx="1.500" fill="currentColor"/><rect x="13.500" y="4" width="4.500" height="16" rx="1.500" fill="currentColor"/>';
I.play = '<path d="M7 4l13 8-13 8z" fill="currentColor"/>';
I.x = '<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/>';
I.ok = '<path d="M4 13l6 6L21 5" stroke="currentColor" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
I.arrow = '<path d="M3 12h16M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
I.worker = '<circle cx="12" cy="9" r="4.500" fill="#ffd9ae"/><path d="M4 22c0-11 16-11 16 0z" fill="#3b82b5"/><path d="M6.500 8.500c0-7 11-7 11 0z" fill="#ffcf4a"/><rect x="5" y="7.600" width="14" height="2" rx="1" fill="#d79d17"/>';

let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const sh=(x,y,w,h,r=3)=>`<rect x="${x+4}" y="${y+5}" width="${w}" height="${h}" rx="${r}" fill="#23431f" opacity=".28"/>`;
const tint=(h,k)=>{const n=parseInt(h.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export function roof(x,y,w,h,col,o={}){const v=o.v??h>w;let s=`${o.ns?'':sh(x,y,w,h)}`;const L=tint(col,.14),D=tint(col,-.16),dd=tint(col,-.3);
if(v){s+=`<rect x="${x}" y="${y}" width="${w/2}" height="${h}" fill="${L}"/><rect x="${x+w/2}" y="${y}" width="${w/2}" height="${h}" fill="${D}"/>`;for(let i=1;i<w/2/6;i++)s+=`<path d="M${x+i*6} ${y}v${h}M${x+w-i*6} ${y}v${h}" stroke="${dd}" stroke-width=".8" opacity=".35"/>`;s+=`<rect x="${x+w/2-1.5}" y="${y-1}" width="3" height="${h+2}" fill="${dd}"/>`}
else{s+=`<rect x="${x}" y="${y}" width="${w}" height="${h/2}" fill="${L}"/><rect x="${x}" y="${y+h/2}" width="${w}" height="${h/2}" fill="${D}"/>`;for(let i=1;i<h/2/6;i++)s+=`<path d="M${x} ${y+i*6}h${w}M${x} ${y+h-i*6}h${w}" stroke="${dd}" stroke-width=".8" opacity=".35"/>`;s+=`<rect x="${x-1}" y="${y+h/2-1.5}" width="${w+2}" height="3" fill="${dd}"/>`}
s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${dd}" stroke-width="1.2"/>`;
if(!o.nc){const cx=x+w*.72,cy=y+h*.24;s+=`<rect x="${cx-3.500}" y="${cy-3.500}" width="7" height="7" fill="#8d5a4d"/><rect x="${cx-1.800}" y="${cy-1.800}" width="3.600" height="3.600" fill="#3b2a28"/>`;if(!o.cold)s+=`<circle cx="${cx+4}" cy="${cy-5}" r="3.500" fill="#fff" opacity=".75"/><circle cx="${cx+9}" cy="${cy-10}" r="5" fill="#fff" opacity=".5"/><circle cx="${cx+16}" cy="${cy-15}" r="6.500" fill="#fff" opacity=".28"/>`}return s}
/** 四季的樹葉顏色：春天開花、秋天變色、冬天積雪 */
export const LEAVES = [['#d98aa6', '#f2a9c0', '#fbd0dd'], null, ['#b5541f', '#dd7a2c', '#f0a548'], ['#9db4bd', '#d3e0e5', '#fbfdfe']];
export function tree(x,y,k=1,pine,leaf){const a=leaf||pine?['#2f7a4c','#3f935c','#55aa6e']:['#5d9e3c','#76b84c','#93cf62'];const r=11*k;return`<ellipse cx="${x+4}" cy="${y+5}" rx="${r}" ry="${r}" fill="#23431f" opacity=".26"/>`+(pine?[1,.68,.36].map((q,i)=>`<path d="${Array.from({length:16},(_,j)=>{const an=j*Math.PI/8,rad=r*q*(j%2?.74:1.05);return(j?'L':'M')+(x+Math.cos(an)*rad).toFixed(1)+' '+(y+Math.sin(an)*rad).toFixed(1)}).join('')}Z" fill="${a[i]}"/>`).join(''):`<circle cx="${x}" cy="${y}" r="${r}" fill="${a[0]}"/><circle cx="${x-r*.12}" cy="${y-r*.12}" r="${r*.8}" fill="${a[1]}"/><circle cx="${x-r*.3}" cy="${y-r*.32}" r="${r*.42}" fill="${a[2]}"/>`)}
export const ship=(x,y,a,col,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 -40C17 -20 17 14 12 34H-12C-17 14 -17 -20 0 -40Z" fill="none" stroke="#fff" stroke-width="7" opacity=".45"/><path d="M4 -34C20 -16 20 16 16 38H-8C-13 16 -13 -16 4 -34Z" fill="#0d4a5c" opacity=".35"/><path d="M0 -38C15 -20 15 14 11 32H-11C-15 14 -15 -20 0 -38Z" fill="#8f5a37"/><path d="M0 -31C10.500 -17 11 12 8 28H-8C-11 12 -10.500 -17 0 -31Z" fill="#d9ae78"/><path d="M-8 18H8V28H-8Z" fill="#a86b41"/><path d="M-9 -20H9M-10 -8H10M-10 4H10" stroke="#b98a55" stroke-width=".8"/><path d="M-19 -9Q0 -23 19 -9Q0 -15 -19 -9Z" fill="#fffaf0"/><path d="M-19 -9Q0 -23 19 -9L18 -7Q0 -17 -18 -7Z" fill="#fffaf0"/><path d="M-12 -12.500Q0 -20 12 -12.500L11 -10Q0 -16.500 -11 -10Z" fill="${col}"/><path d="M-15 11Q0 -1 15 11L14 13.500Q0 4 -14 13.500Z" fill="#fffaf0"/><circle cy="-8" r="2" fill="#5b3b28"/><circle cy="12" r="2" fill="#5b3b28"/></g>`;

export const T = 26; // 一格的大小
const TONE = { 麵包坊: '#c98a4b', 啤酒坊: '#7a9a54', 織布坊: '#a65c86', 裁縫鋪: '#8a62a8', 磚窯: '#b5533c', 陶坊: '#cf7d45', 鐵匠鋪: '#59646c', 家具坊: '#6a9a52', 漁寮: '#4c93a6', 磨坊: '#c2a36b', 木桶坊: '#94673c', 玻璃坊: '#4f9fb0', 乳酪坊: '#cfa23a', 酒莊: '#7a2f4c', 蠟燭坊: '#b98a3e', 藥坊: '#4f9478', 鞋鋪: '#7d5236', 燈匠鋪: '#4a6078', 冶煉廠: '#8a4636' };
const HOUSE = ['#df6248', '#e58a40', '#d4553c'];
export const isShed = k => !!TONE[k];

/** 一棟建築的俯視圖，左上角是 (0,0)，大小 w×h 格 */
export function building(k, w, h, v = 0) {
  const W = w * T, H = h * T; let s = '';
  if (k === '木屋' || k === '磚屋') {
    const br = k === '磚屋', side = v % 2;
    s = roof(5, 5, 42, 42, br ? ['#5d7f99', '#6b7fa8', '#4f7f86'][v % 3] : HOUSE[v % 3], { v: !side, cold: true }) + `<rect x="${side ? 22 : 2}" y="${side ? 47 : 22}" width="${side ? 8 : 3}" height="${side ? 3 : 8}" fill="#e9d6ad"/>`;
    if (br) s += `<rect x="11" y="33" width="7" height="7" fill="#bfe8ee" stroke="#33485a" stroke-width="1"/>`;
    return s;
  }
  if (TONE[k]) return roof(4, 4, W - 8, H - 8, TONE[k], { cold: true });
  if (k === '水井') return `<circle cx="15" cy="16" r="10" fill="#23431f" opacity=".28"/><circle cx="13" cy="13" r="10" fill="#a9a79d"/><circle cx="13" cy="13" r="8" fill="#c9c6b8"/><circle cx="13" cy="13" r="6" fill="#3c97a8"/><path d="M4 13h18" stroke="#7a5036" stroke-width="2.600"/><circle cx="13" cy="13" r="1.800" fill="#5b3b28"/>`;
  if (k === '花園') return `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="7" fill="#7db54a" stroke="#5d9e3c" stroke-width="1.500"/><path d="M4 13h44" stroke="#e9d6ad" stroke-width="4" stroke-dasharray="5 2"/>${[[10, 7, '#e2574c'], [18, 6, '#ffcf4a'], [27, 7, '#d95f7c'], [36, 6, '#fff'], [44, 8, '#8a62a8'], [9, 20, '#ffcf4a'], [18, 20, '#8a62a8'], [28, 20, '#e2574c'], [37, 20, '#ffcf4a'], [44, 19, '#d95f7c']].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3.200" fill="#4f8a35"/><circle cx="${q[0]}" cy="${q[1]}" r="2.100" fill="${q[2]}"/>`).join('')}`;
  if (k === '市場') return `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="6" fill="#d9bd85" stroke="#b99a62" stroke-width="1.500"/>${[[6, 6, '#e2574c'], [28, 6, '#3b82b5'], [6, 29, '#f0b63d'], [28, 29, '#5d9e3c']].map(q => `<rect x="${q[0] + 2}" y="${q[1] + 3}" width="18" height="16" fill="#23431f" opacity=".25"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${q[0] + i * 3}" y="${q[1]}" width="3" height="16" fill="${i % 2 ? '#fffaf0' : q[2]}"/>`).join('')).join('')}`;
  if (k === '教堂') return roof(16, 5, 20, H - 10, '#8d5a7a', { v: true, nc: true }) + roof(5, 14, W - 10, 18, '#8d5a7a', { v: false, nc: true }) + `<circle cx="26" cy="23" r="8" fill="#fffaf0"/><path d="M26 17.500v11M21.500 21.500h9" stroke="#8d5a7a" stroke-width="2.400"/>`;
  if (k === '花圃') return `<rect x="2" y="2" width="22" height="22" rx="7" fill="#8d6240"/><rect x="4" y="4" width="18" height="18" rx="5" fill="#79bd4c"/>${[[8, 8, '#e2574c'], [17, 8, '#ffcf4a'], [8, 17, '#8a62a8'], [17, 17, '#f7a8c0'], [12.5, 12.5, '#fff']].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="${q[2]}"/><circle cx="${q[0]}" cy="${q[1]}" r="1" fill="#b97508"/>`).join('')}`;
  if (k === '行道樹') return `<rect x="4" y="4" width="18" height="18" rx="4" fill="#c9a36a" stroke="#9a6b42"/>` + tree(13, 13, .92, false);
  if (k === '路燈') return `<circle cx="13" cy="13" r="12" fill="#ffe08a" opacity=".5"/><circle cx="13" cy="13" r="7.500" fill="#ffe08a" opacity=".7"/><rect x="8.500" y="8.500" width="9" height="9" rx="2" fill="#33485a"/><rect x="10.300" y="10.300" width="5.400" height="5.400" rx="1.200" fill="#ffcf4a"/>`;
  if (k === '雕像') return `<rect x="5" y="6" width="19" height="19" rx="3" fill="#23431f" opacity=".28"/><rect x="3" y="3" width="19" height="19" rx="3" fill="#d6d3c8" stroke="#85847b"/><rect x="6" y="6" width="13" height="13" rx="2" fill="#bcb9ad"/><ellipse cx="12.500" cy="13" rx="5.500" ry="3.600" fill="#6fae9d"/><circle cx="12.500" cy="12" r="2.800" fill="#8fcdbb"/><path d="M16.500 12l4-5" stroke="#6fae9d" stroke-width="2.200" stroke-linecap="round"/>`;
  if (k === '噴水池') return `<circle cx="29" cy="30" r="22" fill="#23431f" opacity=".25"/><circle cx="26" cy="26" r="22" fill="#c9c6b8" stroke="#a9a79d" stroke-width="2"/><circle cx="26" cy="26" r="17.500" fill="#4fc0c2"/><circle cx="26" cy="26" r="12" fill="none" stroke="#bff0ea" stroke-width="1.600"/><circle cx="26" cy="26" r="7" fill="#d6d3c8"/><circle cx="26" cy="26" r="4.500" fill="#7fdccd"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${(26 + Math.cos(i * 1.047) * 9.500).toFixed(1)}" cy="${(26 + Math.sin(i * 1.047) * 9.500).toFixed(1)}" r="1.900" fill="#fff"/>`).join('')}`;
  if (k === '涼亭') { const p = r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `${(26 + Math.cos(i * .785 + .39) * r).toFixed(1)},${(26 + Math.sin(i * .785 + .39) * r).toFixed(1)}`); const a = p(21); return `<polygon points="${p(21).join(' ')}" transform="translate(4 5)" fill="#23431f" opacity=".28"/>` + a.map((q, i) => `<polygon points="26,26 ${q} ${a[(i + 1) % 8]}" fill="${i % 2 ? '#3f8f76' : '#56ab8f'}" stroke="#2c6a56" stroke-width=".8"/>`).join('') + '<circle cx="26" cy="26" r="3.500" fill="#e8b23d"/>'; }
  if (k === '消防站') return roof(4, 4, W - 8, H - 8, '#b8402e', { nc: true }) + `<circle cx="26" cy="26" r="12.500" fill="#fffaf0"/><path d="M26 16c4 6 7 8.500 7 12.500a7 7 0 01-14 0C19 24.500 22 22 26 16z" fill="#3b82b5"/><path d="M22.500 28.500a3.500 3.500 0 003 3.500" stroke="#bfe8ee" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="8" y="46" width="11" height="5" fill="#5b3b28"/><rect x="33" y="46" width="11" height="5" fill="#5b3b28"/>`;
  if (k === '小倉庫') return roof(4, 4, W - 8, H - 8, '#8f7a60', { nc: true, v: true }) + `<circle cx="26" cy="26" r="12.500" fill="#fffaf0"/><g transform="translate(17 17) scale(.75)" color="#7a5036">${I.box}</g><rect x="6" y="45" width="9" height="8" fill="#cf9c66" stroke="#7a5036"/><rect x="37" y="45" width="9" height="8" fill="#cf9c66" stroke="#7a5036"/>`;
  if (k === '診所') return roof(4, 4, W - 8, H - 8, '#e9e4d6', { nc: true, v: true }) + `<circle cx="26" cy="26" r="12.500" fill="#fff"/><path d="M23.500 18.500h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#3f8f5a"/>`;
  if (k === '燈塔') return `<circle cx="29" cy="30" r="21" fill="#23431f" opacity=".28"/><circle cx="26" cy="26" r="21" fill="#a9a79d"/><circle cx="26" cy="26" r="18" fill="#c9c6b8"/><circle cx="26" cy="26" r="14" fill="#fffaf0"/><circle cx="26" cy="26" r="11.500" fill="#d94f3a"/><circle cx="26" cy="26" r="8" fill="#fffaf0"/><circle cx="26" cy="26" r="5" fill="#ffcf4a"/><circle cx="26" cy="26" r="2.200" fill="#fff"/>`;
  if (k === '大倉庫') { for (let i = 0; i < 3; i++) s += roof(4 + i * 24, 4, 22, H - 8, ['#7d6a55', '#8f7a60', '#7d6a55'][i], { v: true, nc: true }); return s + `<rect x="28" y="41" width="22" height="7" fill="#cf9c66" stroke="#7a5036"/>`; }
  if (k === '醫院') return roof(4, 4, W - 8, H - 8, '#e9e4d6', { nc: true }) + `<circle cx="${W / 2}" cy="${H / 2}" r="13" fill="#fff"/><path d="M${W / 2 - 3} ${H / 2 - 9}h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#c23a22"/>`;
  if (k === '交易所') return roof(4, 4, W - 8, H - 8, '#3f7f86', { nc: true }) + [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${12 + i * 11}" cy="45" r="3" fill="#fff3dc" stroke="#8a8576" stroke-width=".8"/>`).join('') + `<circle cx="${W / 2}" cy="23" r="13" fill="#fffaf0"/><g transform="translate(${W / 2 - 10} 13) scale(.833)">${I.coin}</g>`;
  if (k === '大教堂') return roof(38, 6, 28, H - 12, '#4f6f8f', { v: true, nc: true }) + roof(8, 34, W - 16, 28, '#4f6f8f', { v: false, nc: true }) + `<rect x="35" y="80" width="14" height="16" fill="#8fa9bf" stroke="#33485a"/><rect x="55" y="80" width="14" height="16" fill="#8fa9bf" stroke="#33485a"/><circle cx="52" cy="48" r="11" fill="#e8b23d"/><circle cx="50" cy="46" r="6" fill="#ffe08a"/><path d="M52 41v14M46 46h12" stroke="#8a5a10" stroke-width="2.200"/>`;
  if (k === '港灣女神像') return `<rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="10" fill="#d9d2bd" stroke="#b5ad95" stroke-width="2"/>${[[15, 15], [63, 15], [15, 89], [63, 89]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#5d9e3c"/><circle cx="${q[0] - 1}" cy="${q[1] - 1}" r="4.500" fill="#93cf62"/>`).join('')}<circle cx="39" cy="52" r="25" fill="#7fdccd" stroke="#a9a79d" stroke-width="3"/><path d="M42 34c12 8 12 34 0 42-14 2-20-8-18-22 1-12 8-20 18-20z" fill="#23431f" opacity=".2"/><path d="M39 32c10 8 13 28 8 40H31c-5-12-2-32 8-40z" fill="#8fc9b4"/><path d="M39 36c4 10 5 22 3 36M34 44c-2 8-2 18 0 28" stroke="#5a9a86" stroke-width="1.800" fill="none"/><circle cx="39" cy="36" r="6" fill="#a9dcc9"/><path d="M45 44l12-12" stroke="#8fc9b4" stroke-width="5" stroke-linecap="round"/><circle cx="59" cy="30" r="5" fill="#ffcf4a"/>`;
  if (k === '採石場') {
    s = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="13" fill="#b9b5a6"/><rect x="9" y="8" width="${W - 18}" height="${H - 16}" rx="10" fill="#a19d90"/><rect x="19" y="15" width="${W - 38}" height="${H - 30}" rx="7" fill="#89867b"/>`;
    for (const q of [[8, 33, 13], [57, 34, 12], [59, 6, 11], [10, 7, 10]]) s += `<rect x="${q[0] + 2}" y="${q[1] + 3}" width="${q[2]}" height="${q[2] * .8}" fill="#3a3a34" opacity=".3"/><rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[2] * .8}" rx="1.500" fill="#dad7cb"/>`;
    return s;
  }
  if (k === '牧場') {
    s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="4" fill="#b5da78" stroke="#9a6b42" stroke-width="2.500"/>`;
    for (let i = 0; i <= 6; i++) s += `<circle cx="${4 + i * 16}" cy="4" r="2.200" fill="#7a5036"/><circle cx="${4 + i * 16}" cy="${H - 4}" r="2.200" fill="#7a5036"/>`;
    for (const q of [[17, 15], [33, 36], [74, 14], [88, 33], [15, 35], [70, 38], [34, 13]]) s += `<ellipse cx="${q[0] + 2}" cy="${q[1] + 3}" rx="7" ry="5" fill="#23431f" opacity=".22"/><ellipse cx="${q[0]}" cy="${q[1]}" rx="7" ry="5" fill="#fffdf6"/><circle cx="${q[0] + 7}" cy="${q[1] - 1}" r="2.600" fill="#4a4038"/>`;
    return s;
  }
  if (k === '乳牛場') {
    s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="4" fill="#a5d069" stroke="#9a6b42" stroke-width="2.500"/>` + roof(74, 8, 24, 36, '#a8483a', { v: true, nc: true, ns: true });
    for (const q of [[17, 15], [40, 14], [28, 34], [56, 34]]) s += `<ellipse cx="${q[0] + 2}" cy="${q[1] + 3}" rx="9" ry="5.500" fill="#23431f" opacity=".22"/><ellipse cx="${q[0]}" cy="${q[1]}" rx="9" ry="5.500" fill="#fffdf6"/><circle cx="${q[0] - 3}" cy="${q[1] - 1.500}" r="2.600" fill="#4a4038"/><circle cx="${q[0] + 3}" cy="${q[1] + 2}" r="2.200" fill="#4a4038"/><circle cx="${q[0] + 9}" cy="${q[1]}" r="3" fill="#e8c3a8"/>`;
    return s;
  }
  if (k === '葡萄園') {
    s = `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="4" fill="#a98a55"/>`;
    for (let i = 0; i < 4; i++) { s += `<path d="M7 ${10 + i * 10.700}h${W - 14}" stroke="#7a5036" stroke-width="1.600"/>`; for (let j = 0; j < 6; j++) s += `<circle cx="${12 + j * 11}" cy="${10 + i * 10.700}" r="4.200" fill="${(i + j) % 2 ? '#4f8a35' : '#6aa843'}"/><circle cx="${14 + j * 11}" cy="${12 + i * 10.700}" r="1.700" fill="#7d4a9e"/>`; }
    return s;
  }
  if (k === '採沙場') {
    s = `<rect x="2" y="3" width="${W - 4}" height="${H - 6}" rx="16" fill="#ecd9a0"/><rect x="9" y="9" width="${W - 18}" height="${H - 18}" rx="12" fill="#dfc380"/>`;
    for (const q of [[21, 20, 10], [54, 31, 12], [58, 13, 7]]) s += `<ellipse cx="${q[0] + 2}" cy="${q[1] + 4}" rx="${q[2]}" ry="${q[2] * .7}" fill="#8a6c34" opacity=".3"/><circle cx="${q[0]}" cy="${q[1]}" r="${q[2] * .85}" fill="#f3e2ae"/><circle cx="${q[0] - 2}" cy="${q[1] - 2}" r="${q[2] * .4}" fill="#fff3cd"/>`;
    return s + '<rect x="24" y="34" width="15" height="9" rx="1.500" fill="#a86b41"/><rect x="26" y="36" width="11" height="5" fill="#ecd08a"/>';
  }
  if (k === '礦場') {
    let s = `<rect x="3" y="4" width="72" height="44" rx="10" fill="#8d8176"/><path d="M8 34q6-24 26-26t24 26z" fill="#6f645b"/><path d="M14 34q5-18 20-20t18 20z" fill="#85796e"/><path d="M24 36V24q0-7 9-7t9 7v12z" fill="#2b2522"/><path d="M22 37V22h3v15zM41 37V22h3v15zM21 19h24v4H21z" fill="#a9743f"/><path d="M29 36v11M37 36v11M27 40h12M27 44h12" stroke="#5a4634" stroke-width="1.800"/>`;
    s += '<rect x="52" y="30" width="17" height="10" rx="2" fill="#59646c"/><circle cx="56" cy="42" r="2.600" fill="#2b2522"/><circle cx="65" cy="42" r="2.600" fill="#2b2522"/>'; for (const [x, y] of [[55, 29], [60, 27], [65, 29]]) s += `<circle cx="${x}" cy="${y}" r="3.400" fill="#7b6f68"/><circle cx="${x - .6}" cy="${y - .8}" r="1.500" fill="#d9793f"/>`; return s;
  }
  if (k === '獵場') {
    s = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="9" fill="#86b457"/>` + roof(6, 9, 32, 34, '#75553a', { v: false, cold: true });
    s += tree(50, 13, .75, true) + tree(67, 21, .8, true) + tree(48, 38, .7, true);
    return s + '<path d="M58 34h16v11H58z" fill="none" stroke="#6b4a2c" stroke-width="2.200"/><path d="M61 36l3 1h4l3-1-1 4 1 3h-10l1-3z" fill="#c98a5c"/>';
  }
  if (k === '麥田') {
    s = `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="4" fill="#c99b3c"/>`;
    for (let i = 0; i < 9; i++) { const x = 6 + i * 7.6; s += `<rect x="${x}" y="6" width="5" height="${H - 12}" rx="2.500" fill="#f2cb55"/><path d="M${x + 2.5} 8v${H - 16}" stroke="#d9a933" stroke-width="1.400" stroke-dasharray="2.500 3"/>`; }
    return s;
  }
  if (k === '菜園') {
    s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="4" fill="#8d6240"/>`;
    for (let i = 0; i < 4; i++) { s += `<rect x="7" y="${8 + i * 10}" width="${W - 14}" height="6.500" rx="3" fill="#a77a52"/>`; for (let j = 0; j < 7; j++) s += `<circle cx="${12 + j * 9}" cy="${11 + i * 10}" r="3.800" fill="${i % 2 ? '#4f9a43' : '#79bd4c'}"/>` + (i % 2 ? `<circle cx="${12 + j * 9}" cy="${11 + i * 10}" r="1.500" fill="#f08a3c"/>` : ''); }
    return s;
  }
  if (k === '黏土坑') return `<rect x="3" y="4" width="72" height="44" rx="18" fill="#c58d62"/><rect x="11" y="10" width="56" height="32" rx="14" fill="#ab7049"/><rect x="21" y="16" width="38" height="20" rx="10" fill="#935c3a"/><ellipse cx="22" cy="34" rx="9" ry="5" fill="#6fb4bb"/>`;
  if (k === '伐木場') {
    s = roof(4, 4, 44, H - 8, '#8a6848', { v: false, cold: true });
    for (let i = 0; i < 7; i++) s += `<rect x="53" y="${8 + i * 5.2}" width="21" height="4.400" rx="2.200" fill="${i % 2 ? '#b2773f' : '#9a6338'}"/><circle cx="73" cy="${10.2 + i * 5.2}" r="2.100" fill="#eac68f"/>`;
    return s;
  }
  return '';
}
/** 依船型調整外觀：快船細長、大貨船寬大、武裝船有砲 */
export const fleet = (k, col) => {
  const f = { 商船: [.8, .8], 快船: [.62, .86], 大貨船: [1.02, .95], 武裝船: [.86, .84] }[k];
  return `<g transform="scale(${f[0]} ${f[1]})">${ship(0, 0, 0, col)}${k === '武裝船' ? [-16, 0, 16].map(y => `<rect x="-17" y="${y}" width="7" height="4" rx="1" fill="#2b2f36"/><rect x="10" y="${y}" width="7" height="4" rx="1" fill="#2b2f36"/>`).join('') : k === '大貨船' ? [-24, -2, 18].map(y => `<rect x="-6" y="${y}" width="12" height="8" fill="#b77f49" stroke="#7a5036"/>`).join('') : ''}</g>`;
};
export const badge = (n, tone = '#fff') => `<circle cx="13" cy="14.500" r="11.500" fill="#17324a" opacity=".3"/><circle cx="13" cy="13" r="11.500" fill="${tone}"/><g transform="translate(5 5) scale(.667)" color="#fff">${I[n]}</g>`;
export const svgDoc = (body, w, h, x = 0, y = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`;

/** 地面、道路、海岸與碼頭 */
export function ground(m, box) {
  seed = 11; const R = rnd, W = m.cols * T, H = m.rows * T; let s = '';
  s += `<defs><pattern id="gr" width="78" height="78" patternUnits="userSpaceOnUse"><rect width="78" height="78" fill="#9fcb63"/><path d="M8 14q2-5 4 0M50 30q2-5 4 0M24 58q2-5 4 0M64 66q2-5 4 0M40 8q2-5 4 0" stroke="#7fb04a" stroke-width="1.600" fill="none" stroke-linecap="round"/></pattern></defs><rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="url(#gr)"/>`;
  for (let i = 0; i < 14; i++) { const r = 50 + R() * 50; s += `<ellipse cx="${R() * W}" cy="${R() * H}" rx="${r}" ry="${r * .6}" fill="#8fbd55" opacity=".45"/>`; }
  const y0 = H + 62, L = box.x - 20, Q = box.x + box.w + 20, bottom = box.y + box.h + 20;
  const coast = k => { let p = `M${L} ${y0 + k}`; for (let x = L, i = 0; x < Q; x += 90, i++) p += `Q${x + 45} ${y0 + k + (i % 2 ? 13 : -13)} ${x + 90} ${y0 + k}`; return p + `V${bottom}H${L}Z`; };
  for (const [k, c] of [[-44, '#f1dba4'], [-6, '#e3cd92'], [-1, '#fff'], [3, '#7fdccd'], [25, '#4fc0c2'], [55, '#35a9b3'], [100, '#2a99a9']]) s += `<path d="${coast(k)}" fill="${c}"/>`;
  for (let i = 0; i < 26; i++) s += `<path d="M${(box.x + R() * box.w).toFixed(0)} ${(y0 + 60 + R() * (bottom - y0 - 90)).toFixed(0)}q7-6 14 0t14 0" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>`;
  const roads = [...m.roadCols.map(c => [c * T + 2, box.y - 10, T - 4, (c === 13 ? H + 40 : m.roadRows.at(-1) * T + T - 2) - box.y + 10]), ...m.roadRows.map(r => [box.x - 10, r * T + 3, box.w + 20, T - 6])];
  s += roads.map(q => `<rect x="${q[0] - 1.5}" y="${q[1] - 1.5}" width="${q[2] + 3}" height="${q[3] + 3}" rx="6" fill="#cdb078"/>`).join('') + roads.map(q => `<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" rx="5" fill="#e2c78f"/>`).join('');
  for (let i = 0; i < 160; i++) { const q = roads[Math.floor(R() * roads.length)]; s += `<circle cx="${(q[0] + 3 + R() * (q[2] - 6)).toFixed(1)}" cy="${(q[1] + 3 + R() * (q[3] - 6)).toFixed(1)}" r="${(.9 + R()).toFixed(1)}" fill="#c4a56c"/>`; }
  const wx = 13.5 * T, wy = 19.5 * T;
  s += `<circle cx="${wx}" cy="${wy}" r="22" fill="#cdb078"/><circle cx="${wx}" cy="${wy}" r="20.500" fill="#e2c78f"/><circle cx="${wx + 3}" cy="${wy + 4}" r="9" fill="#23431f" opacity=".25"/><circle cx="${wx}" cy="${wy}" r="9" fill="#a9a79d"/><circle cx="${wx}" cy="${wy}" r="5.500" fill="#3c97a8"/><path d="M${wx - 9} ${wy}h18" stroke="#7a5036" stroke-width="2.500"/>`;
  // 碼頭
  const pk = (x, y, w, h) => { let q = `<rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" fill="#0d4a5c" opacity=".3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cf9c66"/>`; for (let i = 1; i < (h > w ? h : w) / 7; i++) q += h > w ? `<path d="M${x} ${y + i * 7}h${w}" stroke="#9a6b42"/>` : `<path d="M${x + i * 7} ${y}v${h}" stroke="#9a6b42"/>`; return q; };
  const dx = 13 * T + 1; s += pk(dx, H + 34, 24, 190) + pk(dx - 62, H + 104, 62, 16) + pk(dx + 24, H + 104, 62, 16) + pk(dx - 62, H + 180, 62, 16) + pk(dx + 24, H + 180, 62, 16);
  for (const q of [[0, 60], [24, 60], [0, 150], [24, 150], [0, 224], [24, 224], [-62, 104], [-62, 120], [86, 104], [86, 120], [-62, 180], [-62, 196], [86, 180], [86, 196]]) s += `<circle cx="${dx + q[0]}" cy="${H + q[1]}" r="3.600" fill="#6b4630"/>`;
  for (const q of [[4, 50], [13, 57], [-40, 108], [52, 184]]) s += `<rect x="${dx + q[0]}" y="${H + q[1]}" width="9" height="9" fill="#b77f49" stroke="#7a5036"/><path d="M${dx + q[0]} ${H + q[1]}l9 9m0-9l-9 9" stroke="#7a5036" stroke-width=".8"/>`;
  // 地圖外圍的樹林
  for (let i = 0; i < 520; i++) {
    const x = box.x + R() * box.w, y = box.y + R() * (H + 10 - box.y); if (x > -12 && x < W + 12 && y > m.top * T - 12) continue;
    if (roads.some(q => x > q[0] - 12 && x < q[0] + q[2] + 12 && y > q[1] - 12 && y < q[1] + q[3] + 12)) continue;
    s += tree(x, y, .8 + R() * .5, R() > .25);
  }
  return s;
}
/** 湖泊、岩石和沃土 */
export function land(t) {
  const W = t.w * T, H = t.h * T; let s = ''; seed = t.c * 31 + t.r * 7 + 5; const R = rnd; for (let i = 0; i < 5; i++) R();
  if (t.k === 'lake') return `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="22" fill="#e3cd92"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="19" fill="#7fdccd"/><rect x="11" y="11" width="${W - 22}" height="${H - 22}" rx="15" fill="#4fc0c2"/><path d="M${W * .3} ${H * .45}q6-5 12 0t12 0M${W * .55} ${H * .65}q6-5 12 0t12 0" stroke="#fff" stroke-width="1.800" fill="none" opacity=".7" stroke-linecap="round"/><circle cx="${W * .24}" cy="${H * .68}" r="4.500" fill="#5d9e3c"/><circle cx="${W * .31}" cy="${H * .74}" r="3.200" fill="#76b84c"/><circle cx="${W * .24}" cy="${H * .67}" r="1.500" fill="#f6b9c6"/>`;
  if (t.k === 'forest') { s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="#4f8a43" opacity=".75"/>`; for (const [x, y, k, p] of [[13, 13, .95, 1], [38, 11, .9, 0], [26, 24, 1.05, 1], [12, 37, .95, 0], [39, 36, 1, 1]]) s += tree(x, y, k, p); return s; }
  if (t.k === 'clay') { s = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#b9774c"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="13" fill="#cf8c5e"/><path d="M12 18q8-6 15 0t14-1M11 30q8-6 14 0t15-1M17 41q6-4 11 0t8-1" stroke="#a5633c" stroke-width="2" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 6; i++) s += `<circle cx="${10 + R() * (W - 20)}" cy="${10 + R() * (H - 20)}" r="${1.2 + R()}" fill="#e6ab80"/>`; return s; }
  if (t.k === 'soil') { s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="9" fill="#a98a55" opacity=".55"/>`; for (let i = 0; i < 26; i++) s += `<ellipse cx="${5 + R() * (W - 10)}" cy="${5 + R() * (H - 10)}" rx="${2 + R() * 3}" ry="1.500" fill="#7d5f35" opacity=".5"/>`; return s; }
  for (const q of [[6, 24, 22, 22], [24, 8, 23, 24], [8, 8, 17, 15], [29, 31, 17, 15]]) { const [x, y, w, h] = q; s += `<path d="M${x + 4} ${y + 6}l${w * .3} -4 ${w * .6} 3 ${w * .14} ${h * .6} -${w * .4} ${h * .42} -${w * .55} -${h * .1}z" fill="#23431f" opacity=".28"/><path d="M${x} ${y + 3}l${w * .3} -5 ${w * .6} 3 ${w * .14} ${h * .6} -${w * .4} ${h * .42} -${w * .55} -${h * .1}z" fill="#a19d90"/><path d="M${x} ${y + 3}l${w * .3} -5 ${w * .6} 3 -${w * .3} ${h * .35}z" fill="#d0ccbe"/>`; }
  if (t.k === 'ore') { s = s.replaceAll('#a19d90', '#7b6f68').replaceAll('#d0ccbe', '#9b8f86'); for (const [x, y, r] of [[14, 34, 3], [21, 39, 2.2], [32, 20, 3.2], [39, 26, 2.4], [15, 16, 2.4], [36, 39, 2.6], [30, 28, 1.8]]) s += `<path d="M${x - r} ${y}l${r} -${r} ${r} ${r} -${r} ${r}z" fill="#d9793f"/><path d="M${x - r} ${y}l${r} -${r} ${r * .3} ${r * .8}z" fill="#f6b886"/>`; }
  return s;
}
/** 石板路的一格 */
export const slab = (w, h) => { seed = 9; let s = `<rect width="${w}" height="${h}" fill="#8f8d84"/>`; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s += `<rect x="${x * w / 3 + .7}" y="${y * h / 3 + .7}" width="${w / 3 - 1.4}" height="${h / 3 - 1.4}" rx="1.800" fill="${['#c9c6bb', '#bab7ab', '#d4d1c6'][Math.floor(rnd() * 3)]}"/>`; return s; };
/** 燒毀的建築 */
export const ruin = (w, h) => { const W = w * T, H = h * T; seed = 77; let s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="6" fill="#5f5548"/><rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="4" fill="#3d3631"/>`; for (let i = 0; i < w * h * 2; i++) s += `<rect x="${8 + rnd() * (W - 26)}" y="${8 + rnd() * (H - 18)}" width="${8 + rnd() * 9}" height="3.600" rx="1" transform="rotate(${rnd() * 70 - 35} ${W / 2} ${H / 2})" fill="${['#6b4a35', '#84796b', '#29231f'][i % 3]}"/>`; return s; };
/** 冬天屋頂上的積雪 */
export const snowcap = (w, h) => { const W = w * T, H = h * T; let s = `<path d="M7 7H${W - 7}V${H * .3}q-${W * .12} 7-${W * .24} 0t-${W * .24} 1-${W * .24} 1L7 ${H * .36}z" fill="#fff" opacity=".88"/>`; for (let i = 0; i < w * 2; i++) s += `<ellipse cx="${10 + i * (W - 20) / (w * 2 - 1)}" cy="${H * (i % 2 ? .62 : .8)}" rx="${5 + i % 3}" ry="3" fill="#fff" opacity=".7"/>`; return s; };
/** 港務所，等級越高倉庫越多 */
export const harbour = lv => { let s = ''; const g = []; for (let i = 0; i < lv; i++) g.push([i * 48, '#2f6c8c']); for (const q of g) s += roof(q[0] + 4, 4, 42, 38, q[1], { nc: true, v: true }); return s + `<circle cx="25" cy="23" r="12" fill="#fff"/><g transform="translate(16.500 14) scale(.71)" color="#2f6c8c">${I.sail}</g>`; };
