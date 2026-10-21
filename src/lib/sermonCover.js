const DEFAULT_COVER = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg";

/** Always returns an image for a sermon card: its thumbnail, its YouTube frame, or the church cover. */
export default function sermonCover(sermon) {
  if (sermon?.thumbnail) return sermon.thumbnail;
  const id = sermon?.video_url?.match(/(?:youtu\.be\/|v=|embed\/|live\/)([\w-]{11})/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : DEFAULT_COVER;
}