const reel = (code) => ({ id: "ig-" + code, platform: "instagram", url: "https://www.instagram.com/p/" + code + "/embed/captioned/" });
const tiktok = (id, url) => ({ id: "tt-" + id, platform: "tiktok", url });

export const CASES = [
  reel("DhM_wGPxSV2"),
  reel("DR-wD-0jIfG"),
  reel("DJuWnfFst4Q"),
  reel("DfQi2jTm0RC"),
  reel("DXxn_8ltrHK"),
  tiktok("japanbyfood", "https://www.tiktok.com/@japanbyfood/video/7429678752205950225"),
  tiktok("jesslouiseellis", "https://www.tiktok.com/@jesslouiseellis/video/7668941972534578452"),
  tiktok("thegioacosta", "https://www.tiktok.com/@thegioacosta/video/7710576034688601352"),
  tiktok("andreialsmota", "https://www.tiktok.com/@andreialsmota/video/7402993949083847968"),
  tiktok("japaneat", "https://www.tiktok.com/@japaneat/video/7589618188292214029"),
];
