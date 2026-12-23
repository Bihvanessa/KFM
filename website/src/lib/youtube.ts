/** Works with watch, share (youtu.be), live, shorts and embed links. */
export const youTubeId = (url: string | undefined | null) =>
  (url ?? '').trim().match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;

export const youTubeEmbed = (url: string | undefined | null) => {
  const id = youTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
};

export const youTubeThumb = (url: string | undefined | null) => {
  const id = youTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
};

export const youTubeWatch = (url: string | undefined | null) => {
  const id = youTubeId(url);
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
};
